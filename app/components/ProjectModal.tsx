"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { FaGithub, FaExternalLinkAlt, FaTimes } from "react-icons/fa";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;

  project: {
    title: string;
    description: string;
    images: string[];
    technologies: string[];
    github: string;
    demo: string;
    featured?: boolean;
  } | null;
}

export default function ProjectModal({
  isOpen,
  onClose,
  project,
}: ProjectModalProps) {
const [currentImage, setCurrentImage] = useState(0);

useEffect(() => {
  if (project) {
    setCurrentImage(0);
  }
}, [project]);

if (!project) return null;
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Background */}
          <motion.div
            className="fixed inset-0 z-[9998] bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
  initial={{
    opacity: 0,
    scale: 0.85,
    y: 60,
    rotateX: -10,
  }}
  animate={{
    opacity: 1,
    scale: 1,
    y: 0,
    rotateX: 0,
  }}
  exit={{
    opacity: 0,
    scale: 0.9,
    y: 40,
  }}
  transition={{
    type: "spring",
    stiffness: 180,
    damping: 18,
  }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-5"
          >
            <div
              className="relative w-full max-w-5xl rounded-3xl border border-purple-500/30 bg-[#0B0B12] shadow-[0_0_60px_rgba(168,85,247,0.35)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
             <button
  onClick={onClose}
  className="absolute top-5 right-5 z-50
             w-12 h-12
             flex items-center justify-center
             rounded-full
             bg-black/80
             text-white
             border border-white/20
             shadow-lg
             hover:bg-red-500
             transition-all duration-300"
>
  <FaTimes size={22} />
</button>

{/* Image */}
<div className="relative">

  <img
    src={project.images[currentImage]}
    alt={project.title}
    className="w-full h-120 object-cover rounded-t-3xl transition-all duration-300"
  />

  {project.images.length > 1 && (
    <>
      {/* Previous */}
      <button
        onClick={() =>
          setCurrentImage((prev) =>
            prev === 0 ? project.images.length - 1 : prev - 1
          )
        }
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-purple-600 w-10 h-10 rounded-full text-white flex items-center justify-center transition"
      >
        ❮
      </button>

      {/* Next */}
      <button
        onClick={() =>
          setCurrentImage((prev) =>
            prev === project.images.length - 1 ? 0 : prev + 1
          )
        }
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-purple-600 w-10 h-10 rounded-full text-white flex items-center justify-center transition"
      >
        ❯
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {project.images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImage(index)}
            className={`w-3 h-3 rounded-full transition ${
              currentImage === index
                ? "bg-purple-500 scale-125"
                : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </>
  )}

</div>

<div className="p-8">

                {project.featured && (
                  <span className="inline-block mb-4 px-4 py-1 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-sm font-bold">
                    ⭐ Featured
                  </span>
                )}

                <h2 className="text-3xl font-bold mb-4">
                  {project.title}
                </h2>

                <p className="text-gray-400 leading-8 mb-6">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-3 mb-8">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4">

                  <a
                    href={project.demo}
                    target="_blank"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition"
                  >
                    <FaExternalLinkAlt />
                    Live Demo
                  </a>

                  <a
                    href={project.github}
                    target="_blank"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl border border-purple-500 text-white hover:bg-purple-500/20 transition"
                  >
                    <FaGithub />
                    GitHub
                  </a>

                </div>

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}