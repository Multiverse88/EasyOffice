import { s3Storage } from "@payloadcms/storage-s3";

export const mediaBaseUrl = "https://cdn.easylegal.my.id/easyoffice-media";

export const mediaStorage = () => s3Storage({
  bucket: "easyoffice-media",
  collections: {
    media: {
      disablePayloadAccessControl: true,
      generateFileURL: ({ filename, prefix }) =>
        `${mediaBaseUrl}/${[prefix, filename].filter(Boolean).map(encodeURIComponent).join("/")}`,
    },
  },
  config: {
    endpoint: "https://cdn.easylegal.my.id",
    region: "us-east-1",
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.MINIO_ACCESS_KEY ?? "",
      secretAccessKey: process.env.MINIO_SECRET_KEY ?? "",
    },
  },
});
