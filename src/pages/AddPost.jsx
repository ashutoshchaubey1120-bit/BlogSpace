import { Container, PostForm } from "../components";

function AddPost() {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[#171717]">
            Write a New Story
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#737373]">
            Draft your article, add a cover image, and publish when ready.
          </p>
        </div>
        <PostForm />
      </Container>
    </div>
  );
}

export default AddPost;
