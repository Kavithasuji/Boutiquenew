import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RelationType } from '@prisma/client';

/**
 * ===========================================
 * Metadata Table DTO
 * ===========================================
 */

export class CreateMetadataTableDto {
  @IsOptional()
  @IsString()
  databaseName?: string;

  @IsString()
  @IsNotEmpty()
  schemaName: string;

  @IsString()
  @IsNotEmpty()
  tableName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  businessDescription?: string;

  @IsOptional()
  @IsString()
  module?: string;

  @IsOptional()
  rowCount?: bigint;

  @IsOptional()
  @IsString()
  tableType?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsDateString()
  lastSyncedAt?: Date;
}

/**
 * ===========================================
 * Metadata Column DTO
 * ===========================================
 */

export class CreateMetadataColumnDto {
  @IsString()
  @IsNotEmpty()
  schemaName: string;

  @IsString()
  @IsNotEmpty()
  tableName: string;

  @IsString()
  @IsNotEmpty()
  columnName: string;

  @IsString()
  @IsNotEmpty()
  dataType: string;

  @IsInt()
  ordinalPosition: number;

  @IsBoolean()
  isNullable: boolean;

  @IsBoolean()
  isPrimaryKey: boolean;

  @IsBoolean()
  isForeignKey: boolean;

  @IsBoolean()
  isUnique: boolean;

  @IsOptional()
  @IsString()
  defaultValue?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  businessMeaning?: string;
}

/**
 * ===========================================
 * Metadata Relationship DTO
 * ===========================================
 */

export class CreateMetadataRelationshipDto {
  @IsString()
  @IsNotEmpty()
  sourceSchema: string;

  @IsString()
  @IsNotEmpty()
  sourceTable: string;

  @IsString()
  @IsNotEmpty()
  sourceColumn: string;

  @IsString()
  @IsNotEmpty()
  targetSchema: string;

  @IsString()
  @IsNotEmpty()
  targetTable: string;

  @IsString()
  @IsNotEmpty()
  targetColumn: string;

  relationType: RelationType;
}

/**
 * ===========================================
 * Metadata Sync DTO
 * ===========================================
 */

export class MetadataSyncDto {
  @IsOptional()
  @IsBoolean()
  forceRefresh?: boolean = false;
}

/**
 * ===========================================
 * Metadata Sync Response DTO
 * ===========================================
 */

export class MetadataSyncResponseDto {
  success: boolean;

  totalTables: number;

  totalColumns: number;

  totalRelationships: number;

  message: string;
}

/**
 * ===========================================
 * Complete Metadata Snapshot DTO
 * ===========================================
 */

export class MetadataSnapshotDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMetadataTableDto)
  tables: CreateMetadataTableDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMetadataColumnDto)
  columns: CreateMetadataColumnDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMetadataRelationshipDto)
  relationships: CreateMetadataRelationshipDto[];
}