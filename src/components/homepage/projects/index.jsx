// Since you're in src/app/components/homepage/projects/index.jsx
// And your data is in utils/data/projects-data.js
// The correct import should be:

import { projectsData } from '../../../../utils/data/projects-data';
// OR if projectsData is exported from personal-data.js:
// import { projectsData } from '../../../../../utils/data/personal-data';

import ProjectCard from './project-card'; // Also fixed this path - it should be relative to current directory

const Projects = () => {
  // Ensure projectsData is always an array to prevent the error
  const safeProjectsData = Array.isArray(projectsData) ? projectsData : [];
  
  // Debug logging (remove in production)
  console.log('Projects data:', safeProjectsData);
  console.log('Data length:', safeProjectsData.length);

  if (safeProjectsData.length === 0) {
    return (
      <div id='projects' className="relative z-50 my-12 lg:my-24">
        <div className="sticky top-10">
          <div className="w-[80px] h-[80px] bg-violet-100 rounded-full absolute -top-3 left-0 translate-x-1/2 filter blur-3xl opacity-30"></div>
          <div className="flex items-center justify-start relative">
            <span className="bg-[#1a1443] absolute left-0 w-fit text-white px-5 py-3 text-xl rounded-md">
              PROJECTS
            </span>
            <span className="w-full h-[2px] bg-[#1a1443]"></span>
          </div>
        </div>
        <div className="pt-24">
          <p className="text-center text-gray-500">No projects found. Check your data import.</p>
        </div>
      </div>
    );
  }

  return (
    <div id='projects' className="relative z-50 my-12 lg:my-24">
      <div className="sticky top-10">
        <div className="w-[80px] h-[80px] bg-violet-100 rounded-full absolute -top-3 left-0 translate-x-1/2 filter blur-3xl opacity-30"></div>
        <div className="flex items-center justify-start relative">
          <span className="bg-[#1a1443] absolute left-0 w-fit text-white px-5 py-3 text-xl rounded-md">
            PROJECTS
          </span>
          <span className="w-full h-[2px] bg-[#1a1443]"></span>
        </div>
      </div>
      <div className="pt-24">
        <div className="flex flex-col gap-6">
          {safeProjectsData.map((project, index) => (
            <div
              id={`sticky-card-${index + 1}`}
              key={project.id || index}
              className="sticky-card w-full mx-auto max-w-2xl"
              style={{
                position: 'sticky',
                top: `${120 + (index * 20)}px`
              }}
            >
              <div className="box-border flex items-center justify-center rounded shadow-[0_0_30px_0_rgba(0,0,0,0.3)] transition-all duration-[0.5s] bg-white min-h-[200px]">
                <ProjectCard project={project} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;