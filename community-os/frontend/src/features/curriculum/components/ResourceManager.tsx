import { useState } from "react"
import {
  FileText,
  Link2,
  Code2,
  FolderOpen,
  Plus,
  Trash2,
  ExternalLink,
} from "lucide-react"

import type {
  LearningResource,
  ResourceType,
} from "../types/curriculum.types"

import type { CurriculumResourceFormData } from "../schemas/curriculum.schema"

interface ResourceManagerProps {
  resources: LearningResource[]
  onAdd: (resource: CurriculumResourceFormData) => void
  onRemove: (resourceId: string) => void
}

const resourceIcons = {
  PDF: FileText,
  DOCUMENT: FileText,
  LINK: Link2,
  CODE: Code2,
  OTHER: FolderOpen,
}

export default function ResourceManager({
  resources,
  onAdd,
  onRemove,
}: ResourceManagerProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState("")
  const [type, setType] = useState<ResourceType>("PDF")
  const [url, setUrl] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState("")

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"

  const resetForm = () => {
    setTitle("")
    setType("PDF")
    setUrl("")
    setDescription("")
    setError("")
    setIsAdding(false)
  }

  const handleAdd = () => {
    const result = {
      title: title.trim(),
      type,
      url: url.trim(),
      description: description.trim(),
    }

    if (!result.title || !result.url) {
      setError("Resource title and URL are required.")
      return
    }

let parsedUrl: URL

try {
  parsedUrl = new URL(result.url)
} catch {
  setError("Please enter a valid URL.")
  return
}

if (
  !["http:", "https:"].includes(parsedUrl.protocol) ||
  !parsedUrl.hostname
) {
  setError("Only valid HTTP and HTTPS URLs are allowed.")
  return
}

    onAdd(result)
    resetForm()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Learning Resources
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Attach useful materials to this lesson.
          </p>
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            Add Resource
          </button>
        )}
      </div>

      {isAdding && (
        <div className="space-y-4 rounded-xl border border-white/10 bg-[#111827] p-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Resource Title *
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Java Notes"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Resource Type *
            </label>
            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as ResourceType)
              }
              className={inputClass}
            >
              <option value="PDF">PDF</option>
              <option value="DOCUMENT">Document</option>
              <option value="LINK">External Link</option>
              <option value="CODE">Code</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Resource URL *
            </label>
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/resource"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              placeholder="Optional resource description"
              className={inputClass}
            />
          </div>

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Add Resource
            </button>
          </div>
        </div>
      )}

      {resources.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
          <FolderOpen className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-2 text-sm text-slate-400">
            No resources added yet.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {resources.map((resource) => {
            const Icon = resourceIcons[resource.type]

            return (
              <div
                key={resource.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#111827] p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0 text-blue-400" />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {resource.title}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {resource.description || resource.type}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${resource.title}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onRemove(resource.id)}
                    aria-label={`Remove ${resource.title}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}