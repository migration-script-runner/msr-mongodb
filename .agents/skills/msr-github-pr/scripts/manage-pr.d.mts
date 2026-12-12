export interface PackageManifest {
  repository?: string | {url?: string};
}

export function repositoryFromManifest(manifest: PackageManifest): string;
export function assertProjectRoot(currentDirectory: string, repositoryRoot: string): void;
export function assertRepositoryIdentity(actualRepository: string, expectedRepository: string): void;
export function assertMongoRepositoryManifest(manifest: PackageManifest): string;
