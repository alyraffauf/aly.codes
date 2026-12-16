import type { ReactElement } from "react";
import { Project } from "@/app/components/Project";
import { useProjects } from "@/hooks/useProjects";

export function ProjectList({ limit }: { limit?: number }): ReactElement {
  const { projectsWithData, isLoading } = useProjects();

  if (isLoading) {
    return <p>Loading projects...</p>;
  }

  return (
    <div className="overflow-hidden">
      <div className="-mb-px -mr-px grid grid-cols-1 md:grid-cols-2">
        {projectsWithData.slice(0, limit).map((project) => (
          <Project
            key={project.title}
            title={project.title}
            description={project.description}
            link={project.link}
            language={project.language}
            stars={project.stars}
          />
        ))}
      </div>
    </div>
  );
}
