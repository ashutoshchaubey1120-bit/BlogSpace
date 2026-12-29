import { useId, useRef, useState, lazy, Suspense } from "react";
import conf from "../conf/conf";
import { Controller } from "react-hook-form";

const Editor = lazy(() =>
  import("@tinymce/tinymce-react").then((module) => ({
    default: module.Editor,
  }))
);

export default function RTE({
  name,
  control,
  label,
  defaultValue = "",
  rules,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const editorId = useId();
  const labelId = `${editorId}-label`;
  const editorRef = useRef(null);

  return (
    <div className="w-full">
      {label && (
        <label
          id={labelId}
          htmlFor={editorId}
          onClick={() => editorRef.current?.focus()}
          className="block mb-1.5 text-sm font-medium text-[#171717]"
        >
          {label}
        </label>
      )}

      {loading && !error && (
        <div className="flex items-center gap-2 text-xs text-[#737373] mb-2">
          <span className="h-3 w-3 rounded-full border-2 border-[#E5E5E5] border-t-[#635BFF] animate-spin" />
          <span>Loading editor...</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#DC2626]/5 border border-[#DC2626]/20 px-3.5 py-2.5 text-xs text-[#DC2626] mb-3"
        >
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#E5E5E5] overflow-hidden bg-white focus-within:border-[#635BFF] focus-within:ring-2 focus-within:ring-[#635BFF]/15 transition-all">
        <Controller
          name={name || "content"}
          control={control}
          defaultValue={defaultValue}
          rules={rules}
          render={({ field: { onChange, value } }) => (
            <Suspense
              fallback={
                <div className="h-115 flex items-center justify-center text-sm text-[#737373] bg-[#FAFAF8]">
                  Loading editor...
                </div>
              }
            >
              <Editor
                id={editorId}
                apiKey={conf.tinyMCEApiKey}
                value={value ?? ""}
                onInit={(_evt, editor) => {
                  editorRef.current = editor;
                  if (label && editor?.iframeElement) {
                    editor.iframeElement.setAttribute("aria-labelledby", labelId);
                  }
                  if (label && editor?.getBody()) {
                    editor.getBody().setAttribute("aria-label", label);
                  }
                  setLoading(false);
                }}
                onScriptsLoadError={() => {
                  setLoading(false);
                  setError(
                    "Unable to load the editor. Please check your internet connection or TinyMCE configuration."
                  );
                }}
                init={{
                  height: 480,
                  menubar: true,
                  skin: "oxide",
                  plugins: [
                    "advlist",
                    "autolink",
                    "lists",
                    "link",
                    "charmap",
                    "preview",
                    "anchor",
                    "searchreplace",
                    "visualblocks",
                    "code",
                    "fullscreen",
                    "insertdatetime",
                    "table",
                    "help",
                    "wordcount",
                  ],
                  toolbar:
                    "undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help",
                  content_style:
                    "body { font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; line-height: 1.7; color: #171717; padding: 12px 16px; }",
                }}
                onEditorChange={onChange}
              />
            </Suspense>
          )}
        />
      </div>
    </div>
  );
}
