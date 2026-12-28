
import conf from "../conf/conf";
import {
    Client,
    ID,
    Databases,
    Storage,
    Permission,
    Query,
    Role
} from "appwrite";

export class Service {
    client = new Client();
    databases;
    bucket;

    constructor() {
        this.client
            .setEndpoint(conf.appWriteUrl)
            .setProject(conf.appWriteProjectId);

        this.databases = new Databases(this.client);
        this.bucket = new Storage(this.client);
    }

    buildOwnerPermissions(status, userId) {
        if (!userId) {
            throw new Error("User ID is required to set permissions.");
        }

        const readPermission =
            status === "active"
                ? Permission.read(Role.any())
                : Permission.read(Role.user(userId));

        return [
            readPermission,
            Permission.update(Role.user(userId)),
            Permission.delete(Role.user(userId)),
        ];
    }

    buildUniqueSlug(slug) {
        const normalized = (slug || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, "-")
            .replace(/^-+|-+$/g, "");
        const base = normalized || "post";
        const uniqueSuffix = ID.unique();
        const maxBaseLength = Math.max(1, 255 - uniqueSuffix.length - 1);
        const trimmedBase =
            base.slice(0, maxBaseLength).replace(/-+$/g, "") || "post";

        return `${trimmedBase}-${uniqueSuffix}`;
    }

    // Create a new post
    async createPost({ title, slug, content, featuredImage, status, userId }) {
        const permissions = this.buildOwnerPermissions(status, userId);

        const attemptCreate = async (targetSlug) =>
            await this.databases.createDocument(
                conf.appWriteDatabaseId,
                conf.appWriteCollectionId,
                ID.unique(),
                {
                    title,
                    slug: targetSlug,
                    content,
                    featuredImage,
                    status,
                    userId
                },
                permissions
            );

        try {
            return await attemptCreate(this.buildUniqueSlug(slug));
        } catch (error) {
            if (error?.code === 409) {
                try {
                    return await attemptCreate(this.buildUniqueSlug(slug));
                } catch (retryError) {
                    if (retryError?.code === 409) {
                        throw new Error(
                            "A post with this URL slug already exists. Please try saving again.",
                            { cause: retryError }
                        );
                    }
                    throw retryError;
                }
            }
            throw error;
        }
    }

    // Update an existing post
    async updatePost(postId, { title, slug, content, featuredImage, status, userId }) {
        const permissions = this.buildOwnerPermissions(status, userId);

        try {
            return await this.databases.updateDocument(
                conf.appWriteDatabaseId,
                conf.appWriteCollectionId,
                postId,
                {
                    title,
                    slug,
                    content,
                    featuredImage,
                    status
                },
                permissions
            );
        } catch (error) {
            if (error?.code === 409) {
                throw new Error("A post with this URL slug already exists.", {
                    cause: error,
                });
            }
            throw error;
        }
    }

    // Delete a post
    async deletePost(postId) {
        await this.databases.deleteDocument(
            conf.appWriteDatabaseId,
            conf.appWriteCollectionId,
            postId
        );

        return true;
    }

    // Get a single post using its document ID
    async getPost(postId) {
        return await this.databases.getDocument(
            conf.appWriteDatabaseId,
            conf.appWriteCollectionId,
            postId
        );
    }

    // Get a single post using its slug
    async getPostBySlug(slug) {
        const response = await this.databases.listDocuments(
            conf.appWriteDatabaseId,
            conf.appWriteCollectionId,
            [
                Query.equal("slug", slug),
                Query.limit(1)
            ]
        );

        return response.documents[0] || null;
    }

    // Get all posts
    async getPosts(
        queries = [
            Query.equal("status", "active"),
            Query.orderDesc("$createdAt"),
            Query.limit(100),
        ]
    ) {
        return await this.databases.listDocuments(
            conf.appWriteDatabaseId,
            conf.appWriteCollectionId,
            queries
        );
    }

    // Upload featured image
    async uploadFile(file, userId, status = "active") {
        const permissions = this.buildOwnerPermissions(status, userId);

        return await this.bucket.createFile(
            conf.appWriteBucketId,
            ID.unique(),
            file,
            permissions
        );
    }

    // Update featured image permissions
    async updateFilePermissions(fileId, status, userId) {
        if (!fileId) {
            throw new Error("File ID is required to update file permissions.");
        }

        const permissions = this.buildOwnerPermissions(status, userId);

        return await this.bucket.updateFile({
            bucketId: conf.appWriteBucketId,
            fileId,
            permissions,
        });
    }

    // Delete featured image
    async deleteFile(fileId) {
        await this.bucket.deleteFile(
            conf.appWriteBucketId,
            fileId
        );

        return true;
    }

    // Get original image
    getFileView(fileId) {
        if (!fileId) return null;

        return this.bucket.getFileView(
            conf.appWriteBucketId,
            fileId
        );
    }
}

const appwriteService = new Service();

export default appwriteService;