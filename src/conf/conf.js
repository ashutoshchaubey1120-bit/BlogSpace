const conf = {
    appWriteUrl: import.meta.env.VITE_APPWRITE_URL,
    appWriteProjectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
    appWriteDatabaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
    appWriteCollectionId: import.meta.env.VITE_APPWRITE_COLLECTION_ID,
    appWriteBucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID,
    tinyMCEApiKey: import.meta.env.VITE_TINYMCE_API_KEY,
};

const requiredVariables = [
    "appWriteUrl",
    "appWriteProjectId",
    "appWriteDatabaseId",
    "appWriteCollectionId",
    "appWriteBucketId",
    "tinyMCEApiKey",
];

requiredVariables.forEach((key) => {
    if (!conf[key]?.trim()) {
        throw new Error(
            `Missing environment variable for ${key}. Check your .env file.`
        );
    }
});

export default conf;