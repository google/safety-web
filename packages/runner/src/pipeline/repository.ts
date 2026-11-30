// Copyright 2024 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import * as crypto from 'node:crypto';
import * as nodePath from 'node:path';
import {PackageJson} from './typing.js';
import {Reader} from './reader.js';
import * as semver from 'semver';
import {$, ProcessOutput} from 'zx';
import {CommandRunner, hasSucceeded} from './command.js';
import {PackageSummary, Repository} from '@safety-web/types';
import {PackageManager} from '@safety-web/types/pipeline';
import {Logger} from './logger.js';

const knownPackageManagerKinds = ['npm', 'yarn', 'pnpm'] as const;
type KnownPackageManagerKinds = (typeof knownPackageManagerKinds)[number];

/**
 * A subset of versions that we know exist. These are either the latest versions
 * at the time of authoring or LTS.
 */
const knownPackageManagerVersions = {
  npm: ['6.14.18', '8.19.4', '10.7.0', '10.8.2'],
  yarn: ['1.22.22', '3.8.5', '4.4.0'],
  pnpm: ['8.15.9', '9.9.0'],
};

// Skip corepack prompts
$.env['COREPACK_ENABLE_DOWNLOAD_PROMPT'] = '0';

function buildSafeInstallEnv(): NodeJS.ProcessEnv {
  const rawPath = $.env['PATH'] ?? process.env['PATH'] ?? '';
  const sanitizedPath = rawPath
    .split(nodePath.delimiter)
    .filter((entry) => entry.length > 0 && nodePath.isAbsolute(entry))
    .join(nodePath.delimiter);

  return {
    ...$.env,
    PATH: sanitizedPath,
    // Prevent interactive prompts, untrusted package.json mutations, and
    // untrusted packageManager field overrides in the cloned repository.
    COREPACK_ENABLE_DOWNLOAD_PROMPT: '0',
    COREPACK_ENABLE_AUTO_PIN: '0',
    COREPACK_ENABLE_PROJECT_SPEC: '0',
    // Suppress lifecycle/build scripts and untrusted rc binary/plugin hooks
    // across npm, pnpm, Yarn Classic, and Yarn Berry.
    npm_config_ignore_scripts: 'true',
    YARN_ENABLE_SCRIPTS: 'false',
    YARN_IGNORE_PATH: 'true',
    YARN_RC_FILENAME: `.safety-web-empty-${crypto.randomUUID()}.yml`,
    YARN_NODE_LINKER: 'node-modules',
  };
}

/**
 * A repository that can be cloned and processed by safety-web. Can be
 * serialized to a `Repository` proto.
 */
export class RepositoryImpl implements Partial<Repository> {
  packageManagerFound?: PackageManager = undefined;
  packageManagerUsed?: PackageManager = undefined;
  summaries: PackageSummary[] = [];
  stepFailure?: string = undefined;
  private commandRunner: CommandRunner;
  get logs() {
    return this.logger.get().join('\n');
  }

  constructor(
    readonly rootPath: string,
    readonly url: string,
    private readonly reader: Reader,
    private readonly logger: Logger,
  ) {
    this.url = url;
    this.commandRunner = new CommandRunner(logger);
  }

  /**
   * Clone the repository. Create a new directory in a base directory.
   * @param baseDir absolute or relative path to a directory where to create the
   *     new repository directory
   * @returns an Error if the clone operation failed.
   */
  static async clone(
    baseDir: string,
    url: string,
    reader: Reader,
    logger: Logger,
  ): Promise<RepositoryImpl | Error> {
    logger.log(`Cloning repository...`);
    const rootPath = nodePath.resolve(
      baseDir,
      RepositoryImpl.generateDirectoryName(url),
    );

    const repository = new RepositoryImpl(rootPath, url, reader, logger);

    const output = await repository.commandRunner
      .run`GIT_TERMINAL_PROMPT=0 git clone -- ${url} ${rootPath}`;
    if (!hasSucceeded(output)) {
      const errorMessage = `Failed to clone ${url} in ${baseDir}.`;
      repository.stepFailure = 'CLONE';
      repository.logger.log(errorMessage);
      return new Error(errorMessage);
    }
    return repository;
  }

  private static generateDirectoryName(url: string): string {
    return `${Math.floor(Math.random() * 100000)}-${encodeURIComponent(url)}`;
  }

  /**
   * Explore the repository and try to determine the package manager used.
   * @returns an error if the repository could not be explored, undefined if
   * otherwise successful.
   */
  async explore(): Promise<Error | undefined> {
    this.logger.log(`Exploring repository...`);
    if (!this.rootPath) {
      throw new Error(
        `Error while exploring repository: rootPath is undefined.`,
      );
    }
    const rootPackageJson = await this.reader.readJsonFile(
      nodePath.resolve(this.rootPath, 'package.json'),
    );
    if (rootPackageJson instanceof Error) {
      this.stepFailure = 'EXPLORE';
      this.logger.log(
        `Error while exploring repository: ${rootPackageJson.message}`,
      );
      return rootPackageJson;
    }
    this.packageManagerFound = this.getPackageManager(
      rootPackageJson as PackageJson,
    );
  }

  /** Sets of heuristics to determine the package manager used */
  private getPackageManager(packageJson: PackageJson): PackageManager {
    if (packageJson.packageManager) {
      this.logger.log(
        `Found a 'packageManager' field: "${packageJson.packageManager}"`,
      );
      const [packageManagerKind, version] = packageJson.packageManager.split(
        '@',
      ) as [string, string];
      if (
        !(knownPackageManagerKinds as unknown as string[]).includes(
          packageManagerKind,
        )
      ) {
        this.logger.log(
          `Found unknown package manager "${packageManagerKind}".`,
        );
        return {kind: 'UNKNOWN_KIND', version: 'UNKNOWN_VERSION'};
      } else {
        return {kind: packageManagerKind, version};
      }
    }

    if (packageJson['engines']) {
      const engines = packageJson['engines'];
      if (engines['npm']) {
        return {kind: 'npm', version: engines['npm']};
      } else if (engines['yarn']) {
        return {kind: 'yarn', version: engines['yarn']};
      } else if (engines['pnpm']) {
        return {kind: 'pnpm', version: engines['pnpm']};
      }
    }

    return {kind: 'UNKNOWN_KIND', version: 'UNKNOWN_VERSION'};
  }

  /**
   * Install the dependencies using a package manager that follows the constraints
   * found.
   * @param repository
   * @returns
   */
  async install(): Promise<Error | undefined> {
    this.logger.log(`Installing...`);
    const kind = this.packageManagerFound?.kind;
    const version =
      this.packageManagerFound !== undefined &&
      kind !== undefined &&
      kind !== 'UNKNOWN_KIND'
        ? this.tryResolvePackageManagerVersion(this.packageManagerFound)
        : undefined;

    $.verbose = true;
    const installRunner = this.commandRunner.withOptions({
      cwd: this.rootPath,
      env: buildSafeInstallEnv(),
    });

    let installOutput: ProcessOutput;
    switch (kind) {
      case 'yarn': {
        const descriptor =
          version === undefined ? 'yarn@latest' : `yarn@${version}`;
        const isYarnClassic =
          version !== undefined && semver.major(version) === 1;
        this.logger.log(`Installing dependencies with corepack ${descriptor}`);
        installOutput = isYarnClassic
          ? await installRunner.run`corepack ${descriptor} install --ignore-scripts`
          : await installRunner.run`corepack ${descriptor} install --mode=skip-build`;
        break;
      }
      case 'pnpm': {
        const descriptor =
          version === undefined ? 'pnpm@latest' : `pnpm@${version}`;
        this.logger.log(`Installing dependencies with corepack ${descriptor}`);
        installOutput =
          await installRunner.run`corepack ${descriptor} install --ignore-scripts --ignore-pnpmfile`;
        break;
      }
      case 'npm': {
        const descriptor =
          version === undefined ? 'npm@latest' : `npm@${version}`;
        this.logger.log(`Installing dependencies with corepack ${descriptor}`);
        installOutput =
          await installRunner.run`corepack ${descriptor} install --ignore-scripts`;
        break;
      }
      default:
        installOutput =
          await installRunner.run`corepack npm@latest install --ignore-scripts`;
        break;
    }
    if (!hasSucceeded(installOutput)) {
      this.stepFailure = 'INSTALL';
      this.logger.log(
        `Repository installation failed: ${installOutput.text()}`,
      );
      return new Error(installOutput.text());
    }
    return undefined;
  }

  async clean() {
    if (this.rootPath === undefined) {
      this.logger.log('Could not clean the directory. rootPath is undefined.');
      return;
    }
    await this.commandRunner.run`rm -rf -- ${this.rootPath}`;
  }

  // By spec https://semver.org/#is-there-a-suggested-regular-expression-regex-to-check-a-semver-string
  private readonly SEMVER_STRING_REGEX =
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

  /**
   * Try to resolve a package manager version to use. If an explicit version is
   * used in the constraints, use this one. Otherwise, if a pattern is used, try
   * to resolve one of the known manger versions.
   * @param manager a description of the package manager and semver contraints
   * @returns the version to use if successful, undefined otherwise.
   */
  private tryResolvePackageManagerVersion(
    manager: PackageManager,
  ): string | undefined {
    if (!manager.version || manager.version === 'UNKNOWN_VERSION') {
      return undefined;
    }
    // Matches a well formed and well defined semver version
    if (manager.version.match(this.SEMVER_STRING_REGEX)) {
      this.logger.log(
        `Using explicit ${manager.kind} version "${manager.version}"`,
      );
      return semver.clean(manager.version) ?? undefined;
    }

    // Otherwise we assume it's a version range that we need to resolve
    const maxVersion = semver.maxSatisfying(
      knownPackageManagerVersions[manager.kind as KnownPackageManagerKinds],
      manager.version,
    );
    if (maxVersion === null) {
      this.logger.log(`Could not resolve to a known ${manager.kind} version`);
    } else {
      this.logger.log(`Resolved ${manager.kind} version to "${maxVersion}"`);
    }
    return maxVersion ?? undefined;
  }
}
