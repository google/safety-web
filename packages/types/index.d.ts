import type { BinaryWriteOptions } from "@protobuf-ts/runtime";
import type { IBinaryWriter } from "@protobuf-ts/runtime";
import type { BinaryReadOptions } from "@protobuf-ts/runtime";
import type { IBinaryReader } from "@protobuf-ts/runtime";
import type { PartialMessage } from "@protobuf-ts/runtime";
import { MessageType } from "@protobuf-ts/runtime";
/**
 * @generated from protobuf message safety_web.SafetyWebSummary
 */
export interface SafetyWebSummary {
    /**
     * @generated from protobuf field: repeated safety_web.PackageSummary package_summaries = 1
     */
    packageSummaries: PackageSummary[];
    /**
     * @generated from protobuf field: optional safety_web.ExtraInformation extra_information = 2
     */
    extraInformation?: ExtraInformation;
}
/**
 * Summary is tied to a package, not a repo.
 *
 * @generated from protobuf message safety_web.PackageSummary
 */
export interface PackageSummary {
    /**
     * @generated from protobuf field: string summary_version = 1
     */
    summaryVersion: string;
    /**
     * @generated from protobuf field: string package_name = 2
     */
    packageName: string;
    /**
     * @generated from protobuf field: string package_version = 3
     */
    packageVersion: string;
    /**
     * @generated from protobuf field: string package_path = 4
     */
    packagePath: string;
    /**
     * @generated from protobuf field: optional safety_web.Repository repository = 5
     */
    repository?: Repository;
    /**
     * @generated from protobuf field: repeated safety_web.Violation violations = 6
     */
    violations: Violation[];
}
/**
 * @generated from protobuf message safety_web.Repository
 */
export interface Repository {
    /**
     * @generated from protobuf field: string url = 1
     */
    url: string;
    /**
     * @generated from protobuf field: optional string commit_id = 2
     */
    commitId?: string;
}
/**
 * @generated from protobuf message safety_web.Violation
 */
export interface Violation {
    /**
     * @generated from protobuf field: optional string category = 1
     */
    category?: string;
    /**
     * @generated from protobuf field: string rule_id = 2
     */
    ruleId: string;
    /**
     * @generated from protobuf field: string confidence = 3
     */
    confidence: string;
    /**
     * @generated from protobuf field: safety_web.Location location = 5
     */
    location?: Location;
    /**
     * @generated from protobuf field: optional safety_web.Exemption exemption = 6
     */
    exemption?: Exemption;
}
/**
 * @generated from protobuf message safety_web.Location
 */
export interface Location {
    /**
     * @generated from protobuf field: string file_path = 1
     */
    filePath: string;
    /**
     * @generated from protobuf field: int32 line = 2
     */
    line: number;
    /**
     * @generated from protobuf field: int32 column = 3
     */
    column: number;
    /**
     * @generated from protobuf field: int32 end_line = 4
     */
    endLine: number;
    /**
     * @generated from protobuf field: int32 end_column = 5
     */
    endColumn: number;
}
/**
 * @generated from protobuf message safety_web.Exemption
 */
export interface Exemption {
    /**
     * @generated from protobuf field: safety_web.ExemptionType type = 1
     */
    type: ExemptionType;
    /**
     * @generated from protobuf field: string justification = 2
     */
    justification: string;
}
/**
 * @generated from protobuf message safety_web.ExtraInformation
 */
export interface ExtraInformation {
    /**
     * @generated from protobuf field: repeated safety_web.Counter counters = 1
     */
    counters: Counter[];
    /**
     * @generated from protobuf field: repeated safety_web.File processed_files = 2
     */
    processedFiles: File[];
    /**
     * @generated from protobuf field: repeated safety_web.File ignored_files = 3
     */
    ignoredFiles: File[];
}
/**
 * @generated from protobuf message safety_web.Counter
 */
export interface Counter {
    /**
     * @generated from protobuf field: string name = 1
     */
    name: string;
    /**
     * @generated from protobuf field: int32 value = 2
     */
    value: number;
}
/**
 * @generated from protobuf message safety_web.File
 */
export interface File {
    /**
     * @generated from protobuf field: string file_path = 1
     */
    filePath: string;
    /**
     * @generated from protobuf field: optional string comment = 2
     */
    comment?: string;
}
/**
 * @generated from protobuf enum safety_web.ExemptionType
 */
export declare enum ExemptionType {
    /**
     * @generated from protobuf enum value: EXEMPTION_TYPE_UNKOWN = 0;
     */
    EXEMPTION_TYPE_UNKOWN = 0,
    /**
     * Violation is tracked in a safety-web allowlist
     *
     * @generated from protobuf enum value: ALLOWLISTED = 1;
     */
    ALLOWLISTED = 1,
    /**
     * Violation is silenced using ESLint comments
     *
     * @generated from protobuf enum value: ESLINT_SILENCED = 2;
     */
    ESLINT_SILENCED = 2
}
declare class SafetyWebSummary$Type extends MessageType<SafetyWebSummary> {
    constructor();
    create(value?: PartialMessage<SafetyWebSummary>): SafetyWebSummary;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: SafetyWebSummary): SafetyWebSummary;
    internalBinaryWrite(message: SafetyWebSummary, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.SafetyWebSummary
 */
export declare const SafetyWebSummary: SafetyWebSummary$Type;
declare class PackageSummary$Type extends MessageType<PackageSummary> {
    constructor();
    create(value?: PartialMessage<PackageSummary>): PackageSummary;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: PackageSummary): PackageSummary;
    internalBinaryWrite(message: PackageSummary, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.PackageSummary
 */
export declare const PackageSummary: PackageSummary$Type;
declare class Repository$Type extends MessageType<Repository> {
    constructor();
    create(value?: PartialMessage<Repository>): Repository;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Repository): Repository;
    internalBinaryWrite(message: Repository, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.Repository
 */
export declare const Repository: Repository$Type;
declare class Violation$Type extends MessageType<Violation> {
    constructor();
    create(value?: PartialMessage<Violation>): Violation;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Violation): Violation;
    internalBinaryWrite(message: Violation, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.Violation
 */
export declare const Violation: Violation$Type;
declare class Location$Type extends MessageType<Location> {
    constructor();
    create(value?: PartialMessage<Location>): Location;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Location): Location;
    internalBinaryWrite(message: Location, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.Location
 */
export declare const Location: Location$Type;
declare class Exemption$Type extends MessageType<Exemption> {
    constructor();
    create(value?: PartialMessage<Exemption>): Exemption;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Exemption): Exemption;
    internalBinaryWrite(message: Exemption, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.Exemption
 */
export declare const Exemption: Exemption$Type;
declare class ExtraInformation$Type extends MessageType<ExtraInformation> {
    constructor();
    create(value?: PartialMessage<ExtraInformation>): ExtraInformation;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: ExtraInformation): ExtraInformation;
    internalBinaryWrite(message: ExtraInformation, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.ExtraInformation
 */
export declare const ExtraInformation: ExtraInformation$Type;
declare class Counter$Type extends MessageType<Counter> {
    constructor();
    create(value?: PartialMessage<Counter>): Counter;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: Counter): Counter;
    internalBinaryWrite(message: Counter, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.Counter
 */
export declare const Counter: Counter$Type;
declare class File$Type extends MessageType<File> {
    constructor();
    create(value?: PartialMessage<File>): File;
    internalBinaryRead(reader: IBinaryReader, length: number, options: BinaryReadOptions, target?: File): File;
    internalBinaryWrite(message: File, writer: IBinaryWriter, options: BinaryWriteOptions): IBinaryWriter;
}
/**
 * @generated MessageType for protobuf message safety_web.File
 */
export declare const File: File$Type;
export {};
