import type { BinaryWriteOptions } from "@protobuf-ts/runtime";
import type { IBinaryWriter } from "@protobuf-ts/runtime";
import type { BinaryReadOptions } from "@protobuf-ts/runtime";
import type { IBinaryReader } from "@protobuf-ts/runtime";
import type { PartialMessage } from "@protobuf-ts/runtime";
import { MessageType } from "@protobuf-ts/runtime";
import { PackageSummary } from "./index";
/**
 * Captures the project setup used during the analysis
 *
 * @generated from protobuf message safety_web.pipeline.RepoConfig
 */
export interface RepoConfig {
    /**
     * @generated from protobuf field: string name = 1
     */
    name: string;
    /**
     * @generated from protobuf field: string url = 2
     */
    url: string;
    /**
     * @generated from protobuf field: string commit = 3
     */
    commit: string;
}
/**
 * @generated from protobuf message safety_web.pipeline.Package
 */
export interface Package {
    /**
     * @generated from protobuf field: string name = 1
     */
    name: string;
    /**
     * @generated from protobuf field: string relative_path = 2
     */
    relativePath: string;
    /**
     * @generated from protobuf field: string version = 3
     */
    version: string;
    /**
     * @generated from protobuf field: safety_web.PackageSummary safety_web_summary = 4
     */
    safetyWebSummary?: PackageSummary;
    /**
     * @generated from protobuf field: string outcome = 5
     */
    outcome: string;
}
/**
 * @generated from protobuf message safety_web.pipeline.PackageManager
 */
export interface PackageManager {
    /**
     * @generated from protobuf field: string kind = 1
     */
    kind: string;
    /**
     * @generated from protobuf field: string version = 2
     */
    version: string;
}
/**
 * An invocation of the pipeline on 1 repository. Captures characteristics found
 * while analyzing and installing the repository.
 *
 * @generated from protobuf message safety_web.pipeline.Repository
 */
export interface Repository {
    /**
     * @generated from protobuf field: string url = 1
     */
    url: string;
    /**
     * @generated from protobuf field: safety_web.pipeline.PackageManager package_manager_found = 3
     */
    packageManagerFound?: PackageManager;
    /**
     * @generated from protobuf field: safety_web.pipeline.PackageManager package_manager_used = 4
     */
    packageManagerUsed?: PackageManager;
    /**
     * @generated from protobuf field: repeated safety_web.PackageSummary summaries = 5
     */
    summaries: PackageSummary[];
    /**
     * @generated from protobuf field: string logs = 6
     */
    logs: string;
    /**
     * When the repository fails to be set up, record the failing step.
     *
     * @generated from protobuf field: string step_failure = 7
     */
    stepFailure: string;
}
declare class RepoConfig$Type extends MessageType<RepoConfig> {
    constructor();
    create(value?: PartialMessage<RepoConfig>): RepoConfig;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: RepoConfig): RepoConfig;
    internalBinaryWrite(message: RepoConfig, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.pipeline.RepoConfig
 */
export declare const RepoConfig: RepoConfig$Type;
declare class Package$Type extends MessageType<Package> {
    constructor();
    create(value?: PartialMessage<Package>): Package;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Package): Package;
    internalBinaryWrite(message: Package, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.pipeline.Package
 */
export declare const Package: Package$Type;
declare class PackageManager$Type extends MessageType<PackageManager> {
    constructor();
    create(value?: PartialMessage<PackageManager>): PackageManager;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: PackageManager): PackageManager;
    internalBinaryWrite(message: PackageManager, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.pipeline.PackageManager
 */
export declare const PackageManager: PackageManager$Type;
declare class Repository$Type extends MessageType<Repository> {
    constructor();
    create(value?: PartialMessage<Repository>): Repository;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Repository): Repository;
    internalBinaryWrite(message: Repository, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.pipeline.Repository
 */
export declare const Repository: Repository$Type;
export {};
