'use client'

import { motion } from 'framer-motion'
import { Star, GitFork, ExternalLink, Github, Clock } from 'lucide-react'

interface Project {
  id: string
  name: string
  description: string
  language: string
  stars: number
  forks: number
  lastUpdated: string
  isPrivate: boolean
  liveUrl?: string
  technologies: string[]
}

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const getLanguageColor = (language: string) => {
    const colors = {
      'JavaScript': 'bg-yellow-500',
      'TypeScript': 'bg-blue-500',
      'Python': 'bg-green-500',
      'React': 'bg-cyan-500',
      'Vue': 'bg-green-400',
      'Go': 'bg-cyan-600',
      'Rust': 'bg-orange-600',
      'Java': 'bg-red-500',
    }
    return colors[language as keyof typeof colors] || 'bg-gray-500'
  }

  return (
    <motion.div
      className="card p-6 group hover:shadow-lg transition-all duration-200"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {project.name}
            </h3>
            {project.isPrivate && (
              <span className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                Private
              </span>
            )}
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-3">
            {project.description}
          </p>
        </div>

        <div className="flex space-x-2 ml-4">
          <a
            href={`https://github.com/user/${project.name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <Github className="h-4 w-4" />
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {/* Technologies */}
      <div className="flex flex-wrap gap-2 mb-4">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full"
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className={`w-3 h-3 rounded-full ${getLanguageColor(project.language)}`} />
            <span>{project.language}</span>
          </div>
          
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4" />
            <span>{project.stars}</span>
          </div>
          
          <div className="flex items-center space-x-1">
            <GitFork className="h-4 w-4" />
            <span>{project.forks}</span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <Clock className="h-4 w-4" />
          <span>{project.lastUpdated}</span>
        </div>
      </div>
    </motion.div>
  )
}