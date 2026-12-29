# BlogSpace

BlogSpace is a full-stack blog publishing application for creating, organizing, and reading articles. It provides account-based authoring tools, rich text editing, optional featured images, and separate public and draft experiences.

**Live application:** [blogspace-eosin.vercel.app](https://blogspace-eosin.vercel.app)

**Repository:** [github.com/ashutoshchaubey1120-bit/BlogSpace](https://github.com/ashutoshchaubey1120-bit/BlogSpace)

![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Appwrite](https://img.shields.io/badge/Appwrite-FD366E?logo=appwrite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

## Project Overview

BlogSpace combines a React editorial interface with Appwrite authentication, database, and storage services. Signed-in users can write and manage posts from a dedicated dashboard, while published posts remain publicly readable.

The project uses a `status` field with `active` for published posts and `inactive` for drafts. Application code also restricts access to draft article pages to the post author, while Appwrite permissions enforce document access.

## Features

- User registration, email/password login, and session-based logout
- Create, edit, view, and delete posts
- Separate active and draft post states
- Personal post dashboard with published and draft filters
- TinyMCE rich text editing
- Optional PNG, JPG, GIF, or WebP featured images up to 5 MB
- Public article pages for active posts
- Author-only access to inactive posts and editing
- Responsive navigation and layouts
- Loading, empty, error, and delete-confirmation states
- DOMPurify sanitization before rich text content is rendered

## Screenshots

### Homepage

![BlogSpace Home](public/screenshots/home.png)

### Post Editor

![BlogSpace Post Editor](public/screenshots/post-editor.png)

### My Posts

![BlogSpace My Posts](public/screenshots/my-posts.png)

### All Posts

![BlogSpace All Posts](public/screenshots/all-posts.png)

## Tech Stack

| Technology | Purpose |
| --- | --- |
| React 19 | Builds the component-based user interface |
| Vite 8 | Development server and production bundler |
| JavaScript | Application implementation language |
| Tailwind CSS 4 | Utility-first styling and responsive layouts |
| Redux Toolkit 2 | Application state for authentication and posts |
| React Router DOM 7 | Browser routing and protected route layouts |
| Appwrite 30 | Authentication, database documents, and file storage |
| React Hook Form 7 | Form state, validation, and submission handling |
| TinyMCE React 6 | Rich text editor for post content |
| DOMPurify 3 | Sanitizes stored HTML before rendering |
| html-react-parser 6 | Converts sanitized HTML into React elements |
| Vercel | Production hosting and deployment |

## Project Folder Structure

```text
BlogSpace/
├── public/
│   └── screenshots/
│       ├── all-posts.png
│       ├── home.png
│       ├── my-posts.png
│       └── post-editor.png
├── src/
│   ├── appwrite/
│   │   ├── auth.js
│   │   └── config.js
│   ├── components/
│   │   ├── container/
│   │   ├── Header/
│   │   ├── Footer/
│   │   ├── post-form/
│   │   ├── AuthLayout.jsx
│   │   ├── Login.jsx
│   │   ├── RTE.jsx
│   │   ├── Signup.jsx
│   │   └── index.js
│   ├── conf/
│   │   └── conf.js
│   ├── pages/
│   ├── store/
│   │   ├── authSlice.js
│   │   ├── postsSlice.js
│   │   └── store.js
│   ├── utils/
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.sample
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```

## Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`
- npm
- An Appwrite project with authentication, database, collection, and storage configured
- A TinyMCE API key for the editor integration

## Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/ashutoshchaubey1120-bit/BlogSpace.git
cd BlogSpace
npm install
cp .env.sample .env
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Environment Variables

Create a local `.env` file. The following template matches `src/conf/conf.js` and `.env.sample`:

```dotenv
VITE_APPWRITE_URL=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_COLLECTION_ID=your_collection_id
VITE_APPWRITE_BUCKET_ID=your_storage_bucket_id
VITE_TINYMCE_API_KEY=your_tinymce_api_key
```

All six variables are required. `src/conf/conf.js` throws an error at startup when one is missing or empty.

| Variable | Used for |
| --- | --- |
| `VITE_APPWRITE_URL` | Appwrite API endpoint passed to the Appwrite client |
| `VITE_APPWRITE_PROJECT_ID` | Appwrite project used for authentication and API requests |
| `VITE_APPWRITE_DATABASE_ID` | Database containing BlogSpace post documents |
| `VITE_APPWRITE_COLLECTION_ID` | Collection containing post documents |
| `VITE_APPWRITE_BUCKET_ID` | Storage bucket containing featured images |
| `VITE_TINYMCE_API_KEY` | Authentication for TinyMCE editor loading |

Vite exposes variables prefixed with `VITE_` to client-side code. Appwrite project IDs and TinyMCE public keys are not substitutes for server-side secrets, but credentials and private keys must never be placed in this file or committed.

In Vercel, open **Project Settings > Environment Variables**, add the six variables for the required environments, and redeploy. Restart or rebuild the app after changing environment variables.

## Appwrite Configuration

The Appwrite setup below describes the configuration expected by the implementation. Appwrite Console settings must be configured separately; this repository does not automatically provision Appwrite resources.

### Authentication

- Registration calls `Account.create()` with a unique user ID, email, password, and name.
- Registration then creates an email/password session automatically.
- Login calls `Account.createEmailPasswordSession()`.
- Application startup calls `Account.get()` to restore the current session.
- Logout calls `Account.deleteSessions()`.
- Protected client routes use `AuthLayout`; Appwrite permissions remain the authority for backend access.

Enable email/password authentication in Appwrite **Auth > Settings** and verify it is enabled for the target project.

### Database and Collection

Create a database and collection, then copy their IDs into the environment variables.

The post implementation reads and writes these attributes:

| Attribute | Appwrite type | Required | Implementation |
| --- | --- | --- | --- |
| `title` | text | Yes | Post title |
| `slug` | varchar | Yes | URL slug |
| `content` | text | Yes | TinyMCE HTML |
| `featuredImage` | text | No | Appwrite storage file ID |
| `status` | text | Yes | `active` or `inactive` |
| `userId` | text | Yes | Appwrite account ID of the author |

Configure appropriate maximum sizes for `content` and `title` in Appwrite.

Recommended indexes based on queries:

- `slug`: exact/unique lookup for article routes
- `status`: filter public active posts
- `userId`: filter the author's posts
- `$createdAt`: descending sort

A unique slug index may be appropriate. Ensure the index configuration matches the attribute names and types used by the application.

### Post Retrieval and Slugs

- New posts generate an Appwrite document ID and normalize the title-derived slug to lowercase alphanumeric characters and hyphen separators.
- Creation adds an Appwrite unique suffix, for example `my-post-<unique-id>`, to reduce slug collisions.
- Article URLs use `/post/<slug>`.
- A slug lookup uses `Query.equal("slug", slug)` with `Query.limit(1)`.
- Public active-post queries use `Query.equal("status", "active")`, descending creation time, and a limit of 100.
- Dashboard queries use `Query.equal("userId", userId)`, descending creation time, and a limit of 100.
- Editing an existing post uses the Appwrite document ID at `/edit-post/<documentId>`.

### Status Behavior

- `active` posts are intended to be publicly readable.
- `inactive` posts are drafts and should be readable only by their author.
- `My Posts` retrieves both active and inactive posts belonging to the signed-in user.
- `All Posts` and the homepage request only active posts.
- The article page performs a client-side author check before displaying an inactive post.

### Storage

Create a storage bucket and copy its ID into `VITE_APPWRITE_BUCKET_ID`.

The editor accepts PNG, JPG, GIF, and WebP files up to 5 MB. Uploads create a unique file ID. The stored document saves that file ID in `featuredImage`; the browser retrieves it with the Appwrite storage file-view URL.

Deleting a post also attempts to delete its featured file. Replacing an image uploads the new file before updating the document and then deletes the previous file as cleanup.

### Permissions and Security

The post service builds document and file permissions in code:

- Active status: document or file read access for `Role.any()`
- Draft/inactive status: document or file read access for the owner
- Updates: owner access only
- Deletes: owner access only

This is the implementation's document-level and file-level permission model. The Appwrite Console must also have suitable collection, database, and bucket permissions for authenticated operations to succeed.

#### Appwrite Configuration Checklist

After configuring Appwrite, verify the following settings in the Appwrite Console to ensure the application works as expected:

1. The collection has the appropriate permissions for authenticated users.
2. Public posts are readable by visitors, while drafts remain accessible only to their authors.
3. The storage bucket allows authenticated uploads and the intended file access.
4. Document and file update/delete permissions are enforced at the backend.
5. Public file access does not expose private files.
6. The Web platform includes the local development and production domains.

No Appwrite API key or secret belongs in the Vite environment. Appwrite operations in this project run from the browser with project settings and account sessions.

## Available npm Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |

## Vercel Deployment

BlogSpace is deployed using Vercel.

To deploy your own instance:

1. Push the repository to GitHub.
2. In Vercel, import the `BlogSpace` repository.
3. Confirm Vite as the framework preset.
4. Add all six `VITE_*` environment variables under the project settings.
5. Deploy the project.

Add the deployed Vercel domain to Appwrite **Auth > Platforms** as a Web platform. Configure any required local development domains separately.

Because BlogSpace uses React Router for client-side routing, Vercel needs to redirect incoming route requests to the application's entry point. The `vercel.json` file in the project root configures this SPA rewrite:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This allows routes such as `/post/<slug>` and `/edit-post/<documentId>` to load correctly when accessed directly or refreshed in the browser.

## Security Considerations

- Do not commit `.env` files or real Appwrite/TinyMCE values.
- Vite `VITE_*` values are visible in the browser bundle and must not contain private secrets.
- Keep Appwrite permissions enforced in the Console; route guards alone are not authorization.
- Verify collection-level and document-level permissions before publishing.
- Verify bucket-level and file-level permissions before allowing public images.
- Post HTML is sanitized with DOMPurify before it is rendered.
- The `slug` input is sanitized and generated from the title for new posts.
- The article route checks draft ownership in the UI, but backend document permissions provide the real access boundary.
- Review Appwrite allowed domains and session settings for the deployed application.
- Confirm that only the required Appwrite attributes, indexes, and permissions are enabled.

## Future Improvements

- Add server-side or Appwrite Functions-based authorization where stronger enforcement is required
- Add image previews and image replacement/removal controls
- Add post search and category/tag filtering
- Add pagination for larger post collections
- Add author profile pages
- Add automated tests for authentication, post operations, and routing
- Add a sitemap and social metadata for public articles
- Add analytics and image optimization

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused feature or fix branch.
3. Install dependencies with `npm install`.
4. Configure the required Appwrite and TinyMCE environment variables.
5. Run `npm run lint` and `npm run build`.
6. Open a pull request with a clear description and relevant screenshots or test steps.

Keep changes scoped, follow the existing React and JavaScript conventions, and do not commit credentials or environment files.

## License

No license has been specified for this project.

## Author

**Ashutosh Chaubey** — [GitHub Profile](https://github.com/ashutoshchaubey1120-bit)