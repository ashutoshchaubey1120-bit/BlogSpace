import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { Button, Input, RTE, Select } from "../index";
import appwriteService from "../../appwrite/config";
import { addPost, updatePost } from "../../store/postsSlice";

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export default function PostForm({ post }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userData = useSelector((state) => state.auth.userData);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    getValues,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: post?.title || "",
      slug: post?.slug || "",
      content: post?.content || "",
      status: post?.status || "active",
    },
  });

  const titleValue = useWatch({
    control,
    name: "title",
  });

  const slugTransform = useCallback((value) => {
    if (value && typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return "";

      const sanitized = trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 255)
        .replace(/-+$/g, "");

      return sanitized || "post";
    }

    return "";
  }, []);

  useEffect(() => {
    if (post) return;

    setValue("slug", slugTransform(titleValue), {
      shouldValidate: true,
    });
  }, [post, titleValue, slugTransform, setValue]);

  const submit = async (data) => {
    if (loading) return;

    if (!userData?.$id) {
      setError("Please log in before saving a post.");
      return;
    }

    if (post && post.userId !== userData.$id) {
      setError("You do not have permission to edit this post.");
      return;
    }

    setLoading(true);
    setError("");

    let uploadedFileId = null;
    let filePermissionsUpdated = false;
    let postUpdated = false;

    try {
      const imageFile = data.image?.[0];
      let fileId = post?.featuredImage || "";

      if (imageFile) {
        const file = await appwriteService.uploadFile(
          imageFile,
          userData.$id,
          data.status
        );

        if (!file) {
          throw new Error("Failed to upload featured image.");
        }

        uploadedFileId = file.$id;
        fileId = file.$id;
      }

      const postData = { ...data };
      delete postData.image;

      let dbPost;

      if (post) {
        const statusChangedWithExistingImage =
          !imageFile &&
          Boolean(post.featuredImage) &&
          post.status !== data.status;

        if (statusChangedWithExistingImage && data.status === "active") {
          await appwriteService.updateFilePermissions(
            post.featuredImage,
            data.status,
            userData.$id
          );
          filePermissionsUpdated = true;

          dbPost = await appwriteService.updatePost(post.$id, {
            ...postData,
            featuredImage: fileId,
            userId: userData.$id,
          });
          postUpdated = true;
        } else if (statusChangedWithExistingImage && data.status !== "active") {
          dbPost = await appwriteService.updatePost(post.$id, {
            ...postData,
            featuredImage: fileId,
            userId: userData.$id,
          });
          postUpdated = true;

          await appwriteService.updateFilePermissions(
            post.featuredImage,
            data.status,
            userData.$id
          );
          filePermissionsUpdated = true;
        } else {
          dbPost = await appwriteService.updatePost(post.$id, {
            ...postData,
            featuredImage: fileId,
            userId: userData.$id,
          });
          postUpdated = true;
        }

        if (!dbPost) {
          throw new Error("Unable to update post.");
        }

        dispatch(updatePost(dbPost));

        if (imageFile && post.featuredImage) {
          try {
            await appwriteService.deleteFile(post.featuredImage);
          } catch (deleteError) {
            console.error("Old image cleanup failed:", deleteError);
          }
        }
      } else {
        dbPost = await appwriteService.createPost({
          ...postData,
          featuredImage: fileId,
          userId: userData.$id,
        });

        if (dbPost) {
          dispatch(addPost(dbPost));
        }
      }

      if (!dbPost) {
        throw new Error("Unable to save post.");
      }

      navigate(`/post/${dbPost.slug}`);
    } catch (err) {
      console.error("Post submission error:", err);

      if (post && postUpdated && !filePermissionsUpdated) {
        try {
          await appwriteService.updatePost(post.$id, {
            title: post.title,
            slug: post.slug,
            content: post.content,
            featuredImage: post.featuredImage,
            status: post.status,
            userId: userData.$id,
          });
        } catch (rollbackError) {
          console.error("Post rollback failed:", rollbackError);
        }
      }

      if (post && filePermissionsUpdated && !postUpdated) {
        try {
          await appwriteService.updateFilePermissions(
            post.featuredImage,
            post.status,
            userData.$id
          );
        } catch (rollbackError) {
          console.error("File permission rollback failed:", rollbackError);
        }
      }

      if (uploadedFileId) {
        try {
          await appwriteService.deleteFile(uploadedFileId);
        } catch (cleanupError) {
          console.error("Uploaded image cleanup failed:", cleanupError);
        }
      }

      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      {/* Main Writing Canvas */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
        <div>
          <Input
            label="Title"
            placeholder="Write a compelling headline..."
            className="text-base font-medium"
            {...register("title", {
              required: "Title is required",
              validate: (value) =>
                value.trim().length > 0 || "Title cannot be empty",
            })}
          />

          {errors.title && (
            <p className="text-[#DC2626] text-xs mt-1.5">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <Input
            label="URL Slug (Auto-generated)"
            placeholder="generated-from-your-title"
            className="bg-[#FAFAF8] text-[#737373] font-mono text-xs cursor-not-allowed"
            readOnly
            {...register("slug", {
              required: "Slug could not be generated. Enter a valid title.",
              maxLength: {
                value: 255,
                message: "Slug cannot exceed 255 characters",
              },
            })}
          />

          {errors.slug && (
            <p className="text-[#DC2626] text-xs mt-1.5">
              {errors.slug.message}
            </p>
          )}
        </div>

        <div>
          <RTE
            label="Content"
            name="content"
            control={control}
            defaultValue={getValues("content")}
            rules={{
              required: "Post content is required",
              validate: (value) =>
                (value || "").replace(/<[^>]*>/g, "").trim().length > 0 ||
                "Post content cannot be empty",
            }}
          />

          {errors.content && (
            <p className="text-[#DC2626] text-xs mt-2">
              {errors.content.message}
            </p>
          )}
        </div>
      </div>

      {/* Publishing Sidebar */}
      <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-6">
        <div>
          <h2 className="text-base font-bold text-[#171717]">
            Publishing Settings
          </h2>
          <p className="text-xs text-[#737373] mt-0.5">
            Configure visibility and cover image for your story.
          </p>
        </div>

        <div className="border-t border-[#E5E5E5] pt-5 space-y-5">
          <div>
            <Input
              label="Featured Image (Optional)"
              type="file"
              accept="image/png, image/jpeg, image/gif, image/webp"
              {...register("image", {
                onChange: () => {
                  trigger("image");
                },
                validate: (fileList) => {
                  const file = fileList?.[0];
                  if (!file) return true;

                  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                    return "Please select a PNG, JPG, GIF, or WebP image.";
                  }

                  if (file.size > MAX_IMAGE_SIZE_BYTES) {
                    return "Image size must be 5 MB or less.";
                  }

                  return true;
                },
              })}
            />
            <p className="text-xs text-[#737373] mt-1.5">
              PNG, JPG, GIF, or WebP up to 5 MB (16:10 recommended).
            </p>

            {errors.image && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.image.message}
              </p>
            )}
          </div>

          {post?.featuredImage && (
            <div className="rounded-xl overflow-hidden border border-[#E5E5E5] bg-[#FAFAF8]">
              <img
                src={appwriteService.getFileView(post.featuredImage)}
                alt={post.title}
                className="w-full aspect-16/10 object-cover"
              />
            </div>
          )}

          <div>
            <Select
              options={["active", "inactive"]}
              label="Status"
              {...register("status", {
                required: "Post status is required",
              })}
            />
            <p className="text-xs text-[#737373] mt-1.5">
              Active posts appear publicly; inactive posts are saved as drafts.
            </p>

            {errors.status && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.status.message}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-[#DC2626]/5 border border-[#DC2626]/20 px-3.5 py-2.5 text-xs text-[#DC2626]"
          >
            {error}
          </div>
        )}

        <div className="pt-2 border-t border-[#E5E5E5]">
          <Button
            type="submit"
            disabled={loading}
            bgColor={post ? "bg-[#16A34A]" : "bg-[#635BFF]"}
            className="w-full py-2.5"
          >
            {loading
              ? "Saving..."
              : post
                ? "Update Post"
                : "Publish Post"}
          </Button>
        </div>
      </aside>
    </form>
  );
}
