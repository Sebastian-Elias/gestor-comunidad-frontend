// features/blog/BlogModule.tsx
import React from "react";
import { BlogList } from "./components/BlogList";

export const BlogModule: React.FC = () => {
  return (
    <div className="p-6">
      <BlogList />
    </div>
  );
};

export default BlogModule;
