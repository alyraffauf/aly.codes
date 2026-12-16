import type { ReactElement } from "react";
import { FolderGit } from "lucide-react";
import type { LinksFunction, MetaFunction } from "react-router";
import ReactMarkdown from "react-markdown";
import { MarkdownParagraph } from "@/app/components/MarkdownParagraph";
import { ProjectList } from "@/app/components/ProjectList";
import { SectionHeading } from "@/app/components/SectionHeading";
import { getProjectsContent } from "@/lib/content/projects";

export const meta: MetaFunction = () => [
  { title: "Projects · Aly Raffauf" },
  { name: "description", content: "Projects by Aly Raffauf" },
];

export const links: LinksFunction = () => [
  { rel: "canonical", href: "https://aly.codes/projects/" },
];

export function loader(): { projectsContent: string } {
  return {
    projectsContent: getProjectsContent(),
  };
}

const markdownComponents = { p: MarkdownParagraph };

type ProjectsProps = {
  loaderData: { projectsContent: string };
};

export default function Projects({ loaderData }: ProjectsProps): ReactElement {
  return (
    <>
      <SectionHeading as="h1" icon={FolderGit}>
        Projects
      </SectionHeading>
      <div className="prose mb-4 max-w-none prose-a:text-rose-700 prose-a:hover:underline">
        <ReactMarkdown components={markdownComponents}>
          {loaderData.projectsContent}
        </ReactMarkdown>
      </div>
      <ProjectList />
    </>
  );
}
