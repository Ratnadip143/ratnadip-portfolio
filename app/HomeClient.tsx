"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { db } from "../lib/firebase";
import { useRef } from "react";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";
import LoadingScreen from "./components/LoadingScreen";
import ProjectModal from "./components/ProjectModal";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";
import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaDownload,
  FaEye,
  FaChevronDown,
} from "react-icons/fa";
export default function Home() {
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [lastSubmitTime, setLastSubmitTime] = useState(0);
const [scrollProgress, setScrollProgress] = useState(0);
const [formStartTime, setFormStartTime] = useState<number | null>(null);
const [activeSection, setActiveSection] = useState("about");
const [loading,setLoading]=useState(true);
const [sending, setSending] = useState(false);
const [submitCount, setSubmitCount] = useState(0);
const [firstSubmitTime, setFirstSubmitTime] = useState<number | null>(null);
const [selectedProject, setSelectedProject] = useState<any>(null);
const scrollPosition = useRef(0);
const [formData, setFormData] = useState({
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
});
const [errors, setErrors] = useState({
  name: "",
  email: "",
  subject: "",
  message: "",
});
const [userData, setUserData] = useState<any>(null);
const name = userData?.name ?? "Loading...";
const role = userData?.role ?? "Loading...";
const email = userData?.email ?? "Loading...";
const phone = userData?.phone ?? "Loading...";
const github = userData?.github ?? "";
const linkedin = userData?.linkedin ?? "";
const image = userData?.image ?? "/profile.jpeg";
const [projects, setProjects] = useState<any[]>([]);
const [cardRotate, setCardRotate] = useState({
  x: 0,
  y: 0,
});

const [mousePosition, setMousePosition] = useState({
    x: 0,
    y: 0,
});

const [particles] = useState(
  Array.from({ length: 30 }, (_, i) => ({
    id: i,
    size: Math.random() * 6 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 10 + 15,
  }))
);

useEffect(() => {
  if (selectedImage) {
   scrollPosition.current = window.scrollY;

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollPosition.current}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
  } else {
   

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";

    if (scrollPosition.current) {
    window.scrollTo({
    top: scrollPosition.current,
    behavior: "instant",
});
    }
  return () => {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
  };
}
}, [selectedImage]);

useEffect(() => {
  const handleScroll = () => {
    const scrollTop =
      window.pageYOffset || document.documentElement.scrollTop;

    

    const scrollHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;


    const progress =
      scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

    setScrollProgress(progress);
const sections = [
  "about",
  "skills",
  "projects",
  "certifications",
  "achievements",
  "resume",
  "education",
  "contact",
];
const fetchUserData = async () => {
  const querySnapshot = await getDocs(collection(db, "users"));

  querySnapshot.forEach((doc) => {
    setUserData(doc.data());
//     console.log("ROLE =", doc.data().role);
//     console.log("NAME =", doc.data().name);
//     console.log("EMAIL =", doc.data().email);
// console.log(doc.data());
 });
};



const fetchProjects = async () => {
    const querySnapshot = await getDocs(collection(db, "projects"));

    const projectsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    console.log(projectsData);
    setProjects(projectsData);
};
Promise.all([

fetchUserData(),
fetchProjects(),

]).finally(()=>{

setTimeout(()=>{

setLoading(false);

},2500);

});
sections.forEach((section) => {
  const element = document.getElementById(section);

  if (element) {
    const rect = element.getBoundingClientRect();

    if (rect.top <= 150 && rect.bottom >= 150) {
      setActiveSection(section);
    }
  }
});
  };

  handleScroll();

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleScroll);
  window.addEventListener("mousemove", handleMouseMove);
  return () => {
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("resize", handleScroll);
    window.removeEventListener("mousemove", handleMouseMove);
  };
}, []);

const validateEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isFormValid =
  formData.name.trim() !== "" &&
  validateEmail(formData.email) &&
  formData.subject.trim() !== "" &&
  formData.message.trim() !== "" &&
  Object.values(errors).every((error) => error === "");

  if (formStartTime === null) {
    setFormStartTime(Date.now());
}

const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));

  setErrors((prev) => {
  let error = "";

  if (value.trim() === "") {
    error = `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
  } else if (name === "email" && !validateEmail(value)) {
    error = "Please enter a valid email address";
  }

  return {
    ...prev,
    [name]: error,
  };
});
};

const handleCardMove = (
  e: React.MouseEvent<HTMLDivElement, MouseEvent>
) => {
  const rect = e.currentTarget.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const rotateY = ((x / rect.width) - 0.5) * 18;
  const rotateX = (0.5 - y / rect.height) * 18;

  setCardRotate({
    x: rotateX,
    y: rotateY,
  });
};

const resetCard = () => {
  setCardRotate({
    x: 0,
    y: 0,
  });
};

const handleMouseMove = (e: MouseEvent) => {
    setMousePosition({
        x: e.clientX,
        y: e.clientY,
    });
};

if (loading) {
  return <LoadingScreen />;
}
const sendEmail = async (e: React.SyntheticEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (formData.website.trim() !== "") {
  toast.error("Spam detected.");
  return;
}
const typingTime = formStartTime
    ? (Date.now() - formStartTime) / 1000
    : 0;
    console.log("Typing Time:", typingTime);
    if (typingTime < 3) {
    toast.error("Please spend a little more time filling the form.");
    return;
}
// Final validation before sending
const newErrors = {
  name: formData.name.trim() ? "" : "Name is required",
  email: !formData.email.trim()
    ? "Email is required"
    : !validateEmail(formData.email)
    ? "Please enter a valid email address"
    : "",
  subject: formData.subject.trim() ? "" : "Subject is required",
  message: formData.message.trim() ? "" : "Message is required",
};

setErrors(newErrors);

if (Object.values(newErrors).some((error) => error !== "")) {
  return;
}

const now = Date.now();

if (now - lastSubmitTime < 10000) {
  toast.error("Please wait 10 seconds before sending another message.");
  return;
}

setSending(true);
  const form = e.currentTarget;

  try {
    // console.log(formData);

    await addDoc(collection(db, "contactMessages"), {
  name: formData.name,
  email: formData.email,
  subject: formData.subject,
  message: formData.message,
  createdAt: serverTimestamp(),
});

    await emailjs.sendForm(
      "service_3uh912k",
      "template_51iv3v5",
      form,
      "nLoRNqU-VRdhuhJVX"
    );

toast.success("✅ Message Sent Successfully!", {
  description:
    "Thank you for reaching out. I'll get back to you within 24 hours.",
  duration: 5000,
});

setLastSubmitTime(Date.now());
setSubmitCount((prev) => prev + 1);
   setFormData({
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
});
setFormStartTime(null);
    setSending(false);
  } catch (error) {
    console.error(error);
    setSending(false);
    toast.error("❌ Failed to send message.", {
      description: "Please try again later.",
    });
  }
};

  return (



  <main className="relative min-h-screen bg-black text-white flex flex-col items-center px-4 sm:px-6 pt-28 md:pt-36 overflow-x-hidden">

<motion.div
    className="fixed w-[400px] h-[400px] rounded-full pointer-events-none z-0"
    animate={{
        x: mousePosition.x - 200,
        y: mousePosition.y - 200,
    }}
    transition={{
        type: "spring",
        damping: 30,
        stiffness: 150,
    }}
    style={{
        background:
        "radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 70%)",
        filter: "blur(60px)",
    }}
/>

    <div
  className="fixed top-0 left-0 h-2 z-[9999] bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400"
  style={{
    width: `${scrollProgress}%`,
    transition: "width 100ms linear",
  }}
/>


<nav className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-white/5 backdrop-blur-md border border-purple-500/40 shadow-[0_0_40px_rgba(168,85,247,0.8)] px-8 py-3 rounded-full">
<ul
  className="
    flex
    gap-6
    text-sm
    overflow-x-auto
    whitespace-nowrap
    scroll-smooth
    scrollbar-thin
    scrollbar-thumb-purple-500
    scrollbar-track-transparent
    [-ms-overflow-style:none]
    [scrollbar-width:thin]
  "
>
  {/* About */}
  <li className="relative">
    <a
      href="#about"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "about"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "about" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">About</span>
    </a>
  </li>

  {/* Skills */}
  <li className="relative">
    <a
      href="#skills"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "skills"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "skills" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Skills</span>
    </a>
  </li>

  {/* Projects */}
  <li className="relative">
    <a
      href="#projects"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "projects"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "projects" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Projects</span>
    </a>
  </li>

  {/* Certifications */}
  <li className="relative">
    <a
      href="#certifications"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "certifications"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "certifications" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Certifications</span>
    </a>
  </li>

  {/* Achievements */}
  <li className="relative">
    <a
      href="#achievements"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "achievements"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "achievements" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Achievements</span>
    </a>
  </li>

{/* Resume */}
<li className="relative">
  <a
    href="#resume"
    className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
      activeSection === "resume"
        ? "text-white"
        : "text-gray-300 hover:text-purple-400"
    }`}
  >
    {activeSection === "resume" && (
      <motion.div
        layoutId="activeNav"
        className="absolute inset-0 rounded-full bg-purple-600/30 shadow-[0_0_20px_rgba(168,85,247,0.7)]"
        transition={{
          type: "spring",
          stiffness: 450,
          damping: 35,
        }}
      />
    )}

    <span className="relative z-10">Resume</span>
  </a>
</li>

  {/* Education */}
  <li className="relative">
    <a
      href="#education"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "education"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "education" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Education</span>
    </a>
  </li>

  {/* Contact */}
  <li className="relative">
    <a
      href="#contact"
      className={`relative px-4 py-2 rounded-full transition-colors duration-300 ${
        activeSection === "contact"
          ? "text-white"
          : "text-gray-300 hover:text-purple-400"
      }`}
    >
      {activeSection === "contact" && (
        <motion.div
          layoutId="activeNav"
          className="absolute inset-0 rounded-full bg-purple-600/30 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 35,
          }}
        />
      )}
      <span className="relative z-10">Contact</span>
    </a>
  </li>
</ul>
</nav>
 
 <section className="relative min-h-screen w-full flex flex-col items-center justify-center pt-1">


<motion.img
  src={image}
  alt="Ratnadip Roy"
  className="w-56 h-56 rounded-full object-cover border-4 border-purple-500 shadow-[0_0_60px_rgba(168,85,247,0.9)]"
  animate={{
   y: [0, -8, 0]
  }}
  transition={{
    duration: 4,
    repeat: Infinity,
    ease: "easeInOut",
  }}
  whileHover={{
    scale: 1.08,
    rotate: 2,
  }}
/>

   <motion.div
className="absolute top-[-120px] left-[-120px] w-[700px] h-[700px] rounded-full bg-purple-500/30 blur-[180px]"
  animate={{
    x: [0, 80, 0],
    y: [0, 50, 0],
    scale: [1, 1.15, 1],
  }}
  transition={{
    duration: 12,
    repeat: Infinity,
    ease: "easeInOut",
  }}
/>

<motion.div
  className="absolute bottom-[-150px] right-[-150px] w-[750px] h-[750px] rounded-full bg-cyan-500/12 blur-[200px]"
  animate={{
    x: [0, -90, 0],
    y: [0, -60, 0],
    scale: [1, 1.12, 1],
  }}
  transition={{
    duration: 14,
    repeat: Infinity,
    ease: "easeInOut",
  }}
/>

<motion.div
  className="absolute top-[40%] left-[45%] w-[350px] h-[350px] rounded-full bg-pink-500/20 blur-[120px]"
  animate={{
    scale: [1, 1.25, 1],
    opacity: [0.3, 0.7, 0.3],
  }}
  transition={{
    duration: 10,
    repeat: Infinity,
    ease: "easeInOut",
  }}
/>
<div className="-mt-2 mb-6 flex justify-center">
  <div className="flex items-center gap-3 px-5 py-2 rounded-full bg-green-500/10 border border-green-500/30 backdrop-blur-md">

    <span className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></span>

    <span className="text-green-300 font-medium">
      Open to Internships & Collaborations
    </span>

  </div>
</div>

<motion.h1
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{
    duration: 1.5,
    ease: "easeOut",
  }}
  className="text-5xl sm:text-7xl md:text-8xl font-black mb-4 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 bg-clip-text text-transparent tracking-tight"
>
{name}
</motion.h1>

<div className="text-xl sm:text-2xl font-semibold text-purple-400 mb-6 min-h-[40px]">
{userData ? (

    <TypeAnimation
        sequence={[
            "Cloud Computing Student",
            2000,
            "Generative AI Enthusiast",
            2000,
            "Full Stack Developer",
            2000,
            role,
            2000,
            "Cognizance 2026 Prize Winner 🏆",
            2000,
            "Building the Future with AI 🚀",
            2500,
        ]}
        wrapper="span"
        speed={50}
        repeat={Infinity}
        cursor={true}
    />

) : (

    <span>Loading...</span>

)}
</div>

     <p className="max-w-2xl text-center text-gray-400 text-base sm:text-lg">
       Building AI-powered and cloud-based solutions that solve real-world problems. Passionate about Generative AI, Software Development, and Emerging Technologies.
      </p>
<div className="relative z-30 mt-10 flex flex-col md:flex-row gap-4 items-center justify-center">
<motion.a
  href="#projects"
  whileHover={{
    scale: 1.08,
    y: -3,
    boxShadow: "0 0 45px rgba(168,85,247,0.95)",
  }}
  whileTap={{ scale: 0.96 }}
  transition={{ type: "spring", stiffness: 400 }}
 className="px-7 py-3 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-600 rounded-xl text-white font-semibold transition-all duration-300 inline-block shadow-[0_0_20px_rgba(168,85,247,0.45)] hover:shadow-[0_0_45px_rgba(168,85,247,0.85)]"
>
  View Projects
</motion.a>

<motion.a
  href="#contact"
  whileHover={{
    scale: 1.08,
    y: -3,
    boxShadow: "0 0 40px rgba(168,85,247,0.85)",
  }}
  whileTap={{ scale: 0.96 }}
  transition={{ type: "spring", stiffness: 400 }}
  className="px-7 py-3 border-2 border-purple-600 rounded-xl text-white font-semibold transition-all duration-300 inline-block shadow-[0_0_15px_rgba(168,85,247,0.25)] hover:shadow-[0_0_35px_rgba(168,85,247,0.65)] hover:bg-purple-600/10"
>
  Contact Me
</motion.a>

      </div>
     <div className="mt-10 flex justify-center items-center gap-7">
        <div className="mt-6 flex gap-6 text-2xl">
 <motion.a
  href={linkedin}
  target="_blank"
  rel="noopener noreferrer"
  whileHover={{
    scale: 1.2,
    y: -6,
    rotate: -8,
  }}
  whileTap={{ scale: 0.95 }}
  transition={{
    type: "spring",
    stiffness: 350,
    damping: 12,
  }}
  className="text-gray-300 hover:text-[#0A66C2]"
>
  <FaLinkedin size={32} />
</motion.a>

<motion.a
  href="https://github.com/Ratnadip143"
  target="_blank"
  rel="noopener noreferrer"
  whileHover={{
    scale: 1.2,
    y: -6,
    rotate: 8,
  }}
  whileTap={{ scale: 0.95 }}
  transition={{
    type: "spring",
    stiffness: 350,
    damping: 12,
  }}
  className="text-gray-300 hover:text-white"
>
  <FaGithub size={32} />
</motion.a>
  <motion.a
  href="mailto:ratnadip143rr@gmail.com"
  whileHover={{
    scale: 1.2,
    y: -6,
    rotate: -8,
  }}
  whileTap={{ scale: 0.95 }}
  transition={{
    type: "spring",
    stiffness: 350,
    damping: 12,
  }}
  className="text-gray-300 hover:text-purple-400"
>
  <FaEnvelope size={32} />
</motion.a>
</div>
      </div>

<motion.a
  href="#about"
  className="mt-14 flex flex-col items-center text-gray-400 hover:text-purple-400 transition-colors"
  animate={{
    y: [0, 10, 0],
  }}
  transition={{
    duration: 1.8,
    repeat: Infinity,
    ease: "easeInOut",
  }}
>
  <span className="text-sm mb-2 tracking-widest uppercase">
    Scroll Down
  </span>

  <FaChevronDown size={24} />
</motion.a>

</section>

<motion.section
id="about"
className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    About Me
  </h2>

 <motion.div
  onMouseMove={handleCardMove}
  onMouseLeave={resetCard}
  animate={{
    rotateX: cardRotate.x,
    rotateY: cardRotate.y,
  }}
  transition={{
    type: "spring",
    stiffness: 220,
    damping: 18,
  }}
  style={{
    transformStyle: "preserve-3d",
  }}
  className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:border-purple-500 transition duration-300"
>
  <p className="text-gray-300 text-lg leading-8">
  Hello! I'm{" "}
  <span className="text-purple-400 font-semibold">
    Ratnadip Roy
  </span>
  , a B.Tech CSE (Cloud Computing & Generative AI) student at{" "}
  <span className="text-purple-400 font-semibold">
    Lovely Professional University
  </span>
  . I am passionate about building AI-powered and cloud-based solutions for real-world problems.
</p>

    <br />

    <p className="text-gray-300 text-lg leading-8">
      I enjoy building innovative software solutions, exploring Artificial
      Intelligence, Cloud Technologies, Full Stack Development, and solving
      real-world problems through technology.
    </p>

    <br />

    <p className="text-gray-300 text-lg leading-8">
      My interests include AI, Cloud Computing, Database Management Systems,
      Web Development, and Entrepreneurship.
    </p>
</motion.div>
</motion.section>




{/* Skills */}
<motion.section
  id="skills"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 md:mb-12">
    Tech Stack
  </h2>

 <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5 md:gap-8 px-4 sm:px-6">

    {/* Programming Languages */}
    
    <motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{
    duration: 0.45,
  }}
  viewport={{ once: true }}
  className="group relative w-full max-w-full overflow-hidden rounded-3xl border border-purple-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.25)] hover:border-purple-400 hover:shadow-[0_0_45px_rgba(168,85,247,0.55)] transition-all duration-500 isolate">
<div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/techstack-programming-languages-bg.jpg')",
    opacity: 0.35,
    filter: "brightness(1.25)",
    transform: "scale(1.02)",
  }}
/>

<div className="absolute inset-0 rounded-2xl bg-black/45" />

<div className="relative z-10 p-6">
  <div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-[0_0_25px_rgba(168,85,247,0.5)] text-2xl md:text-3xl">
  💻
</div>
      <h3 className="text-xl md:text-2xl font-bold tracking-wide text-white mb-4 md:mb-6">
  Programming Languages
</h3>

<p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
  Strong foundation in programming languages used for software
  development, algorithms, automation, and modern application building.
</p>

      <div className="flex flex-wrap gap-2 md:gap-3">
        {["C", "C++", "Python", "JavaScript"].map((skill) => (
          <span
            key={skill}
className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-purple-400/40 bg-white/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:border-transparent hover:scale-105"          >
            {skill}
          </span>
        ))}
      </div>
</div>
</motion.div>

    {/* Frontend */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{ duration: 0.45 }}
  viewport={{ once: true }}
  className="group relative w-full max-w-full overflow-hidden rounded-3xl border border-cyan-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(34,211,238,0.25)] hover:border-cyan-400 hover:shadow-[0_0_45px_rgba(34,211,238,0.55)] transition-all duration-500 isolate"
>
  <div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/techstack-frontend-development-bg.jpg')",
    opacity: 0.35,
    filter: "brightness(1.25)",
    transform: "scale(1.02)",
  }}
/>

<div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-black/55 via-black/40 to-cyan-950/40" />

<div className="relative z-10 p-8">

<div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[0_0_25px_rgba(34,211,238,0.55)] text-2xl md:text-3xl">
  🌐
</div>

     <h3 className="text-xl md:text-2xl font-bold tracking-wide text-white mb-4 md:mb-6">
    Frontend Development
</h3>

<p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
    Building responsive, interactive and high-performance user interfaces
    using modern frontend frameworks and libraries.
</p>

      <div className="flex flex-wrap gap-2 md:gap-3">
        {["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS"].map((skill) => (
          <span
            key={skill}
            className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-cyan-400/40 bg-white/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-blue-500 hover:border-transparent hover:scale-105"          >
            {skill}
          </span>
        ))}
      </div>
    </div>
   </motion.div>

    {/* Backend */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{ duration: 0.45 }}
  viewport={{ once: true }}
  className="group relative w-full max-w-full overflow-hidden rounded-3xl border border-green-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:border-green-400 hover:shadow-[0_0_45px_rgba(16,185,129,0.6)] transition-all duration-500 isolate"
>
<div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/techstack-backend-database-bg.jpg')",
    opacity: 0.35,
    filter: "brightness(1.25)",
    transform: "scale(1.02)",
  }}
/>

<div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-black/55 via-black/40 to-emerald-950/40" />

<div className="relative z-10 p-8">
  <div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-[0_0_25px_rgba(16,185,129,0.55)] text-2xl md:text-3xl">
  🗄️
</div>

      <h3 className="text-xl md:text-2xl font-bold tracking-wide text-white mb-4 md:mb-6">
  Backend & Database
</h3>

<p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
  Developing secure server-side applications, REST APIs and efficient database solutions for scalable software systems.
</p>
      <div className="flex flex-wrap gap-2 md:gap-3">
        {["Firebase", "SQL", "DBMS", "Node.js"].map((skill) => (
          <span
            key={skill}
            className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-emerald-400/40 bg-white/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-emerald-500 hover:to-green-500 hover:border-transparent hover:scale-105"          >
            {skill}
          </span>
        ))}
      </div>
    </div>
   </motion.div>

    {/* Cloud & AI */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{ duration: 0.45 }}
  viewport={{ once: true }}
className="group relative w-full max-w-full overflow-hidden rounded-3xl border border-amber-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(245,158,11,0.25)] hover:border-amber-400 hover:shadow-[0_0_45px_rgba(245,158,11,0.55)] transition-all duration-500 isolate">
<div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/techstack-cloud-ai-bg.jpg')",
    opacity: 0.35,
    filter: "brightness(1.25)",
    transform: "scale(1.02)",
  }}
/>

<div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-black/55 via-black/40 to-amber-950/40" />

<div className="relative z-10 p-8">
  <div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-[0_0_25px_rgba(168,85,247,0.5)] text-2xl md:text-3xl">
    🤖
</div>

      <h3 className="text-xl md:text-2xl font-bold tracking-wide text-amber-300 mb-4 md:mb-6">
    Cloud & AI
</h3>

<p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
    Building intelligent cloud-native applications powered by AI, Generative AI,
    Prompt Engineering and modern deployment platforms.
</p>

      <div className="flex flex-wrap gap-2 md:gap-3">
        {[
          "Cloud Computing",
          "Generative AI",
          "Prompt Engineering",
          "AI Tools"
        ].map((skill) => (
          <span
            key={skill}
            className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-amber-400/40 bg-amber-500/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-amber-500 hover:to-orange-500 hover:border-transparent hover:scale-105"          >
            {skill}
          </span>
        ))}
      </div>
    </div>
   </motion.div>

    {/* Tools */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{ y: -8, scale: 1.02 }}
  transition={{ duration: 0.45 }}
  viewport={{ once: true }}
  className="group relative w-full max-w-full overflow-hidden rounded-3xl border border-slate-400/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(148,163,184,0.25)] hover:border-slate-300 hover:shadow-[0_0_45px_rgba(148,163,184,0.55)] transition-all duration-500 isolate"
>
  <div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/techstack-tools-platforms-bg.jpg')",
    opacity: 0.35,
    filter: "brightness(1.25)",
    transform: "scale(1.02)",
  }}
/>

<div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-black/55 via-black/40 to-slate-900/40" />

<div className="relative z-10 p-8">
  <div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-slate-300 to-slate-600 shadow-[0_0_25px_rgba(148,163,184,0.55)] text-2xl md:text-3xl">
  🛠️
</div>

      <h3 className="text-xl md:text-2xl font-bold tracking-wide text-slate-200 mb-4 md:mb-6">
  Tools & Platforms
</h3>

<p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
  Modern development tools, collaboration platforms, version control, deployment services and embedded development utilities.
</p>

      <div className="flex flex-wrap gap-2 md:gap-3">
        {[
          "Git",
          "GitHub",
          "VS Code",
          "Arduino IDE",
          "Firebase",
          "Vercel",
          "ESP32"
        ].map((skill) => (
          <span
            key={skill}
            className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-slate-400/40 bg-slate-500/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-slate-500 hover:to-gray-600 hover:border-transparent hover:scale-105"          >
            {skill}
          </span>
        ))}
      </div>
    </div>
     </motion.div>


{/* Core Strengths */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{ y: -8, scale: 1.02 }}
  transition={{ duration: 0.45 }}
  viewport={{ once: true }}
  className="group relative overflow-hidden rounded-3xl border border-rose-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(244,63,94,0.25)] hover:border-rose-400 hover:shadow-[0_0_45px_rgba(244,63,94,0.55)] transition-all duration-500 isolate"
>
  {/* Background */}
  <div
    className="absolute inset-0 bg-cover bg-center rounded-3xl"
    style={{
      backgroundImage: "url('/techstack-core-strengths-bg.jpg')",
      opacity: 0.35,
      filter: "brightness(1.25)",
      transform: "scale(1.02)",
    }}
  /> 

  {/* Overlay */}
  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-black/55 via-black/40 to-rose-950/40" />

  {/* Content */}
  <div className="relative z-10 p-8">

    <div className="mb-5 flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 shadow-[0_0_30px_rgba(244,63,94,0.55)] text-2xl md:text-3xl">
      🚀
    </div>

    <h3 className="text-xl md:text-2xl font-bold tracking-wide text-rose-300 mb-4 md:mb-6">
      Core Strengths
    </h3>

    <p className="text-sm md:text-base text-gray-300 mb-5 leading-6 md:leading-7">
      Professional qualities that help me solve problems efficiently,
      collaborate with teams, adapt quickly to new technologies, and
      continuously improve as a software engineer.
    </p>

    <div className="flex flex-wrap gap-2 md:gap-3">

      {[
        "Problem Solving",
        "Quick Learner",
        "Critical Thinking",
        "Team Collaboration",
        "Leadership",
        "Communication",
        "Adaptability",
        "Time Management",
      ].map((skill) => (
        <span
          key={skill}
          className="group px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-rose-400/40 bg-rose-500/10 backdrop-blur-md text-xs md:text-sm text-white font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-rose-500 hover:to-red-500 hover:border-transparent hover:scale-105"          >
          {skill}
        </span>
      ))}

    </div>

  </div>

</motion.div>
    </div>
</motion.section>

<motion.section
  id="projects"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Projects
  </h2>

  <div className="grid grid-cols-1 gap-8">
    {projects.map((project, index) => {
      const technologies = Array.isArray(project.technologies)
        ? project.technologies
        : (project.technologies || "")
            .split(",")
            .map((tech: string) => tech.trim())
            .filter(Boolean);

      const image = project.imageURL || "/projects/agrotech.png";

      return (
        <motion.div
          key={project.id || index}
          onClick={() =>
            setSelectedProject({
              title: project.title,
              images: [image],
              description: project.description,
              technologies,
              github: project.github || "",
              demo: (project.liveDemo || "").trim(),
            })
          }
          onMouseMove={handleCardMove}
          onMouseLeave={resetCard}
          animate={{
            rotateX: cardRotate.x,
            rotateY: cardRotate.y,
          }}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          whileHover={{
            y: -12,
            scale: 1.04,
          }}
          transition={{
            type: "spring",
            stiffness: 280,
            damping: 18,
          }}
          style={{
            transformStyle: "preserve-3d",
          }}
          className="
            relative group w-full max-w-5xl mx-auto
            bg-gradient-to-br from-white/[0.08] via-white/[0.04] to-emerald-500/[0.05]
            p-5 md:p-7 rounded-3xl
            border border-emerald-400/30
            hover:border-emerald-400/70
            shadow-[0_0_40px_rgba(16,185,129,0.12)]
            hover:shadow-[0_0_60px_rgba(16,185,129,0.22)]
            transition-all duration-500
          "
        >
          {index === 0 && (
            <div className="absolute top-4 right-4 z-20">
              <motion.span
                animate={{ scale: [1, 1.06, 1] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs font-bold shadow-lg"
              >
                ⭐ Featured
              </motion.span>
            </div>
          )}

          <motion.img
            src={image}
            alt={project.title || "Project image"}
            className="w-full h-48 object-contain bg-white rounded-xl mb-4 p-4"
            whileHover={{
              scale: 1.05,
              rotateX: 6,
              rotateY: -6,
              y: -4,
              filter: `
                drop-shadow(0 0 18px rgba(16,185,129,0.45))
                drop-shadow(0 10px 30px rgba(16,185,129,0.30))
              `,
            }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 18,
            }}
          />

          <motion.div
            className="pointer-events-none absolute top-0 -left-full h-full w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            whileHover={{ left: "150%" }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
            }}
          />

          <div className="pointer-events-none absolute top-6 left-6 right-6 h-48 rounded-xl bg-gradient-to-t from-black/35 via-transparent to-transparent" />

          <h3 className="text-2xl font-semibold mb-3">
            {project.title}
          </h3>

          <p className="text-gray-400">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-2 mt-4 mb-5">
            {technologies.map((tech: string, techIndex: number) => (
              <motion.span
                key={`${tech}-${techIndex}`}
                whileHover={{
                  scale: 1.1,
                  y: -2,
                }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: techIndex * 0.08,
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                }}
                className="px-3 py-1 text-xs rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300"
              >
                {tech}
              </motion.span>
            ))}
          </div>

          <div className="mt-auto pt-6 flex flex-wrap gap-3">
            {project.liveDemo && (
              <motion.a
                href={project.liveDemo.trim()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                whileHover={{
                  scale: 1.05,
                  y: -2,
                }}
                whileTap={{ scale: 0.96 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                }}
                className="px-4 py-2 bg-emerald-500 text-black rounded-lg hover:bg-emerald-400 transition duration-300 flex items-center justify-center"
              >
                🚀 Live Demo
              </motion.a>
            )}

            {project.github && (
              <motion.a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                whileHover={{
                  scale: 1.05,
                  y: -2,
                }}
                whileTap={{ scale: 0.96 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                }}
                className="px-4 py-2 border border-emerald-500 text-emerald-400 rounded-lg hover:bg-emerald-500/20 transition duration-300 flex items-center justify-center gap-2"
              >
                <FaGithub size={20} />
                GitHub
              </motion.a>
            )}
          </div>
        </motion.div>
      );
    })}
  </div>
</motion.section>

<motion.section
  id="experience"
  className="relative py-24 w-full max-w-6xl overflow-hidden rounded-3xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Project Experience
  </h2>
<motion.div
  initial={{
    opacity: 0,
    y: 40,
    scale: 0.96,
  }}
  whileInView={{
    opacity: 1,
    y: 0,
    scale: 1,
  }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{
    type: "spring",
    stiffness: 280,
    damping: 18,
  }}
  viewport={{ once: true }}
  className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition-all duration-500">

 <motion.div
  className="absolute inset-0 bg-cover bg-center rounded-2xl"
  style={{
    backgroundImage: "url('/experience-bg.jpg')",
    filter: "brightness(1.45) contrast(1.15) saturate(1.1)",
  }}
  initial={{ scale: 1 }}
  whileHover={{
    scale: 1.08,
  }}
 transition={{
  type: "spring",
  stiffness: 120,
  damping: 20,
}}
/>

<div className="absolute inset-0 rounded-2xl bg-black/45" />

<div className="relative z-10">

    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">

      <div>
        <motion.h3
    initial={{ opacity: 0, y: -15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{
        duration: 0.5,
        type: "spring",
        stiffness: 220,
    }}
    whileHover={{
        scale: 1.02,
        textShadow: "0px 0px 18px rgba(192,132,252,0.7)",
    }}
    className="text-2xl font-semibold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent"
>
    Cloud Computing • Generative AI • Full Stack Development
</motion.h3>

       <motion.p
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{
        delay: 0.25,
        duration: 0.5,
    }}
    whileHover={{
        x: 4,
        color: "#ffffff",
    }}
    className="text-gray-400 mt-2"
>
    Lovely Professional University
</motion.p>

      </div>

      <motion.span
  animate={{
    scale: [1, 1.05, 1],
  }}
  transition={{
    duration: 2,
    repeat: Infinity,
    ease: "easeInOut",
  }}
  className="mt-4 md:mt-0 px-4 py-2 bg-purple-500/20 border border-purple-500 rounded-full text-sm text-purple-300 shadow-lg shadow-purple-500/20"
>
  2025 | Present
</motion.span>

    </div>

    <ul className="space-y-4 text-gray-300 leading-8 list-disc pl-6">

     <motion.li
  initial={{ opacity: 0, x: -20 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0, duration: 0.4 }}
>
  Developing AI-powered and cloud-based applications using modern web technologies.
</motion.li>

     <motion.li
  initial={{ opacity: 0, x: -20 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0.1, duration: 0.4 }}
>
  Built <span className="text-purple-400 font-semibold">AgroTech</span>, an intelligent smart farming platform integrating Artificial Intelligence, Firebase, ESP32, and IoT technologies.
</motion.li>

      <motion.li
  initial={{ opacity: 0, x: -20 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0.2, duration: 0.4 }}
>
  Designed and developed a responsive portfolio website using Next.js, React, TypeScript, and Tailwind CSS.
</motion.li>

      <motion.li
  initial={{ opacity: 0, x: -20 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0.3, duration: 0.4 }}
>
  Implemented Firebase Authentication, Realtime Database, and cloud-based services for scalable application development.
</motion.li>

      <motion.li
  initial={{ opacity: 0, x: -20 }}
  whileInView={{ opacity: 1, x: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0.4, duration: 0.4 }}
>
  Exploring Cloud Computing, Generative AI, Full Stack Development, and Open Source technologies through hands-on projects.
</motion.li>

    </ul>
</div>
  </motion.div> 
</motion.section>

{/* Open Source */}
<motion.section
  id="opensource"
  className="relative py-24 w-full max-w-6xl overflow-hidden rounded-3xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Open Source
  </h2>

  <motion.div
    initial={{ opacity: 0, y: 40, scale: 0.96 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    whileHover={{ y: -8, scale: 1.02 }}
    viewport={{ once: true }}
    transition={{
      type: "spring",
      stiffness: 280,
      damping: 18,
    }}
    className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition-all duration-500"
  >
    {/* Background */}
    <motion.div
      className="absolute inset-0 bg-cover bg-center rounded-2xl"
      style={{
        backgroundImage: "url('/opensource-bg.jpg')",
        opacity: 0.65,
        filter: "brightness(1.45) contrast(1.15) saturate(1.1)",
      }}
      initial={{ scale: 1 }}
      whileHover={{ scale: 1.08 }}
      transition={{ duration: 0.6 }}
    />

    {/* Overlay */}
    <div className="absolute inset-0 bg-black/45 rounded-2xl" />

    {/* Content */}
    <div className="relative z-10">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">

        <div>
          <h3 className="text-2xl font-bold text-purple-400">
            Mentor 🧑‍💻 AgroTech Open Source Project
          </h3>

          <p className="text-gray-300 mt-2">
            GitHub | 2025 – Present
          </p>
        </div>

        <span className="mt-4 md:mt-0 px-4 py-2 bg-purple-500/20 border border-purple-500 rounded-full text-sm text-purple-300 shadow-lg shadow-purple-500/20">
          Active
        </span>

      </div>

      <ul className="space-y-4 text-gray-300 leading-8 list-disc pl-6">

        <motion.li
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0 }}
        >
          Mentoring contributors and guiding them through the AgroTech open-source project.
        </motion.li>

        <motion.li
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Reviewing pull requests, resolving issues, and maintaining project quality.
        </motion.li>

        <motion.li
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          Collaborating through GitHub using branches, pull requests, and issue tracking.
        </motion.li>

        <motion.li
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          Supporting feature development, documentation, and continuous project improvement.
        </motion.li>

      </ul>

      <div className="mt-8">

        <a
          href="https://github.com/Ratnadip143/Agrotech-v1"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 transition text-white font-medium shadow-lg shadow-purple-500/30"
        >
          View GitHub Repository →
        </a>

      </div>

    </div>

  </motion.div>

</motion.section>



<motion.section
  id="certifications"
  className="py-24 w-full max-w-7xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Certifications
  </h2>

  <div className="grid md:grid-cols-3 gap-8">

    {/* AI Bootcamp */}
    <div
      onClick={() => setSelectedImage("/ai-bootcamp.jpeg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/ai-bootcamp.jpeg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          AI Bootcamp
        </h3>
        <p className="text-gray-400">
          OpenxAI
        </p>
      </div>
    </div>

    {/* Anger Management */}
    <div
      onClick={() => setSelectedImage("/anger-management.jpg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/anger-management.jpg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          Anger Management
        </h3>
        <p className="text-gray-400">
          Apna Vidyalaya
        </p>
      </div>
    </div>

    {/* Yashoda AI */}
    <div
      onClick={() => setSelectedImage("/yashoda-ai.jpg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/yashoda-ai.jpg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          AI Literacy Campaign
        </h3>
        <p className="text-gray-400">
          Yashoda AI
        </p>
      </div>
    </div>

    {/* Cyber Security Workshop */}
    <div
      onClick={() => setSelectedImage("/cyber-security-workshop.jpg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/cyber-security-workshop.jpg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          Cyber Security Workshop
        </h3>
        <p className="text-gray-400">
          ANSH InfoTech
        </p>
      </div>
    </div>

    {/* Building with AI */}
    <div
      onClick={() => setSelectedImage("/building-with-ai.jpg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/building-with-ai.jpg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          Building with Artificial Intelligence
        </h3>
        <p className="text-gray-400">
          Saylor Academy
        </p>
      </div>
    </div>

    {/* Infosys */}
    <div
      onClick={() => setSelectedImage("/infosys-cyber-security.jpg")}
      className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
    >
      <img
        src="/infosys-cyber-security.jpg"
        className="w-full h-52 object-cover"
      />
      <div className="p-5">
        <h3 className="text-xl font-semibold">
          Introduction to Cyber Security
        </h3>
        <p className="text-gray-400">
          Infosys Springboard
        </p>
      </div>
    </div>

    {/* Community Development Project */}
<div
  onClick={() => setSelectedImage("/CDP.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition-all duration-300"
>
  <img
    src="/CDP.jpg"
    alt="Community Development Project Certificate"
    className="w-full h-52 object-cover"
  />

  <div className="p-5">
    <h3 className="text-xl font-semibold">
      Community Development Project
    </h3>

    <p className="text-gray-400">
      Times Foundation × Lovely Professional University
    </p>
  </div>
</div>

{/* WeXL AI Certificate */}
<div
  onClick={() => setSelectedImage("/Certificate_XP_Ratnadip_Roy.png")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition-all duration-300"
>
  <img
    src="/Certificate_XP_Ratnadip_Roy.png"
    alt="WeXL AI FluentEdge AI Course Certificate"
    className="w-full h-52 object-cover"
  />

  <div className="p-5">
    <h3 className="text-xl font-semibold">
      FluentEdge AI Course
    </h3>

    <p className="text-gray-400">
      WeXL AI × Lovely Professional University
    </p>
  </div>
</div>
{/* Generative AI for Marketers */}
<div
  onClick={() => setSelectedImage("/Generative Ai.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition-all"
>
  <img
    src="/Generative Ai.jpg"
    alt="Generative AI for Marketers Certificate"
    className="w-full h-52 object-cover"
  />

  <div className="p-5">
    <h3 className="text-xl font-semibold">
      Generative AI for Marketers
    </h3>

    <p className="text-gray-400">
      Simplilearn SkillUp
    </p>
  </div>
</div>

{/* Network Fundamentals */}
<div
  onClick={() => setSelectedImage("/Network Fundamentals.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition-all"
>
  <img
    src="/Network Fundamentals.jpg"
    alt="Network Fundamentals Certificate"
    className="w-full h-52 object-cover"
  />

  <div className="p-5">
    <h3 className="text-xl font-semibold">
      Network Fundamentals
    </h3>

    <p className="text-gray-400">
      Infosys Springboard
    </p>
  </div>
</div>

{/* Gear UP Season 5 - Participation Certificate */}
<div
  onClick={() => setSelectedImage("/gear-up-sih-2026.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
>
  <img
    src="/gear-up-sih-2026.jpg"
    alt="Gear UP Season 5 Participation Certificate"
    className="w-full h-52 object-cover"
  />
  <div className="p-5">
    <h3 className="text-xl font-semibold">
      Gear UP Season 5
    </h3>
    <p className="text-gray-400">
      Gateway to Smart India Hackathon • LPU
    </p>
  </div>
</div>



{/* IIT Roorkee Cognizance 2026 - Biotrace */}
<div
  onClick={() => setSelectedImage("/cognizance-2026-biotrace.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
>
  <img
    src="/cognizance-2026-biotrace.jpg"
    alt="IIT Roorkee Cognizance 2026 Biotrace Certificate"
    className="w-full h-52 object-cover"
  />
  <div className="p-5">
    <h3 className="text-xl font-semibold">
      Certificate of Appreciation
    </h3>
    <p className="text-gray-400">
      Biotrace • Cognizance 2026 • IIT Roorkee
    </p>
  </div>
</div>

  </div>
</motion.section>

<motion.section
  id="achievements"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Achievements
  </h2>

  <div className="grid md:grid-cols-3 gap-8">

    {/* Achievement 1 */}
    <div
      onClick={() => setSelectedImage("/armageddon-30kg.jpg")}
      className="cursor-pointer bg-white/5 p-4 rounded-2xl border border-white/10 hover:scale-105 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition duration-300"
    >
      <img
        src="/armageddon-30kg.jpg"
        alt="1st Place"
        className="rounded-xl mb-4 w-full h-56 object-cover"
      />

      <h3 className="text-xl font-semibold">
        1st Place – Armegadon (30 Kg)
      </h3>

      <p className="text-gray-400">
        Cognizance 2026, IIT Roorkee
      </p>
    </div>

    {/* Achievement 2 */}
    <div
      onClick={() => setSelectedImage("/armageddon-8kg.jpg")}
      className="cursor-pointer bg-white/5 p-4 rounded-2xl border border-white/10 hover:scale-105 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition duration-300"
    >
      <img
        src="/armageddon-8kg.jpg"
        alt="3rd Place"
        className="rounded-xl mb-4 w-full h-56 object-cover"
      />

      <h3 className="text-xl font-semibold">
        3rd Place – Armegadon (8 Kg)
      </h3>

      <p className="text-gray-400">
        Cognizance 2026, IIT Roorkee
      </p>
    </div>

    {/* Achievement 3 */}
    <div
      onClick={() => setSelectedImage("/pitch-perfect.jpg")}
      className="cursor-pointer bg-white/5 p-4 rounded-2xl border border-white/10 hover:scale-105 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] transition duration-300"
    >
      <img
        src="/pitch-perfect.jpg"
        alt="Pitch Perfect"
        className="rounded-xl mb-4 w-full h-56 object-cover"
      />

      <h3 className="text-xl font-semibold">
        Pitch Perfect Competition
      </h3>

      <p className="text-gray-400">
        3rd Position – Lovely Professional University
      </p>
    </div>

      {/* CELESTA'26 Certificate */}
<div
  onClick={() => setSelectedImage("/celesta-2026.jpg")}
  className="cursor-pointer bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] hover:scale-105 transition duration-300"
>
  <img
    src="/celesta-2026.jpg"
    alt="CELESTA 2026 Certificate"
    className="w-full h-52 object-cover"
  />
  <div className="p-5">
    <h3 className="text-xl font-semibold">1st Place – Robot War (08 Kg)</h3>
    <p className="text-gray-400">CELESTA'26, IIT Patna</p>
  </div>
</div>

  </div>

  {/* Hackathons & Competitions */}
<motion.section
  id="competitions"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Hackathons & Competitions
  </h2>

  <div className="space-y-8">

{/* Cognizance 2026 */}
<motion.div
  initial={{
    opacity: 0,
    y: 40,
    scale: 0.96,
  }}
  whileInView={{
    opacity: 1,
    y: 0,
    scale: 1,
  }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{
    type: "spring",
    stiffness: 280,
    damping: 18,
  }}
  viewport={{ once: true }}
  className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-purple-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.65)] transition-all duration-500"
>
  {/* Animated Background */}
  <motion.div
    className="absolute inset-0 bg-cover bg-center rounded-2xl"
    style={{
      backgroundImage: "url('/competition-cognizance-bg.jpg')",
      opacity: 0.45,
      filter: "brightness(1.35)",
    }}
    initial={{ scale: 1 }}
    whileHover={{ scale: 1.08 }}
    transition={{ duration: 0.6 }}
  />

  {/* Overlay */}
  <div className="absolute inset-0 bg-black/45 rounded-2xl" />

  {/* Content */}
  <div className="relative z-10">

    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">

      <div>

        <h3 className="text-2xl font-bold text-purple-400">
          Cognizance 2026
        </h3>

        <p className="text-gray-300 mt-2">
          Indian Institute of Technology (IIT) Roorkee
        </p>

      </div>

      <motion.span
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
        className="mt-4 md:mt-0 px-4 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/30"
      >
        2026
      </motion.span>

    </div>

    <ul className="space-y-4 text-gray-300 leading-8 list-disc pl-6">

      <li>
        🥇 Secured <strong>1st Place</strong> in <strong>Armegadon (30 Kg)</strong> at IIT Roorkee's Cognizance 2026.
      </li>

      <li>
        🥉 Secured <strong>3rd Place</strong> in <strong>Armegadon (8 Kg)</strong> at IIT Roorkee's Cognizance 2026.
      </li>

      <li>
        🤖 Competed against teams from multiple engineering institutions across India.
      </li>

      <li>
        🚀 Demonstrated robotics, engineering, teamwork, and real-time problem-solving skills.
      </li>

    </ul>

  </div>

</motion.div>

   {/* Pitch Perfect */}
<motion.div
  initial={{
    opacity: 0,
    y: 40,
    scale: 0.96,
  }}
  whileInView={{
    opacity: 1,
    y: 0,
    scale: 1,
  }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{
    type: "spring",
    stiffness: 280,
    damping: 18,
  }}
  viewport={{ once: true }}
  className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-purple-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.65)] transition-all duration-500"
>
  {/* Background */}
  <motion.div
    className="absolute inset-0 bg-cover bg-center rounded-2xl"
    style={{
      backgroundImage: "url('/competition-pitchperfect-bg.jpg')",
      opacity: 0.45,
      filter: "brightness(1.35)",
    }}
    initial={{ scale: 1 }}
    whileHover={{ scale: 1.08 }}
    transition={{ duration: 0.6 }}
  />

  {/* Overlay */}
  <div className="absolute inset-0 bg-black/45 rounded-2xl" />

  {/* Content */}
  <div className="relative z-10">
    <div className="flex justify-between items-center flex-wrap">
      <div>
        <h3 className="text-2xl font-bold text-purple-400">
          Pitch Perfect Competition
        </h3>

        <p className="text-gray-300 mt-2">
          Lovely Professional University
        </p>
      </div>

      <motion.span
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
        className="px-4 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/30"
      >
        2026
      </motion.span>
    </div>

    <ul className="mt-6 list-disc pl-6 space-y-3 text-gray-300">
      <li>
        🏆 Secured <strong>3rd Place</strong> in Pitch Perfect Competition.
      </li>

      <li>
        🥇 Awarded <strong>Certificate of Merit (A++)</strong>.
      </li>

      <li>
        💡 Presented an innovative technology-based project before judges.
      </li>

      <li>
        🤝 Demonstrated teamwork, presentation skills, and problem-solving
        abilities.
      </li>
    </ul>
    </div>
</motion.div>
</div>

{/* CELESTA'26 - IIT Patna */}
<motion.div
  initial={{
    opacity: 0,
    y: 40,
    scale: 0.96,
  }}
  whileInView={{
    opacity: 1,
    y: 0,
    scale: 1,
  }}
  whileHover={{
    y: -8,
    scale: 1.02,
  }}
  transition={{
    type: "spring",
    stiffness: 280,
    damping: 18,
  }}
  viewport={{ once: true }}
  className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-purple-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.65)] transition-all duration-500"
>
  {/* Background */}
  <motion.div
    className="absolute inset-0 bg-cover bg-center rounded-2xl"
    style={{
      backgroundImage: "url('/competition-celesta-bg.png')",
      opacity: 0.25,
      filter: "brightness(1.2)",
    }}
    initial={{ scale: 1 }}
    whileHover={{ scale: 1.08 }}
    transition={{ duration: 0.6 }}
  />

  {/* Overlay */}
  <div className="absolute inset-0 bg-black/55 rounded-2xl" />

  {/* Content */}
  <div className="relative z-10">
    <div className="flex justify-between items-center flex-wrap">
      <div>
        <h3 className="text-2xl font-bold text-purple-400">
          CELESTA'26
        </h3>

        <p className="text-gray-300 mt-2">
          Indian Institute of Technology (IIT) Patna
        </p>
      </div>

      <motion.span
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
        className="px-4 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/30"
      >
        2026
      </motion.span>
    </div>

    <ul className="mt-6 list-disc pl-6 space-y-3 text-gray-300">
      <li>
        🥇 Secured <strong>1st Position</strong> in
        <strong> Robot War (08 Kg)</strong> at CELESTA'26.
      </li>

      <li>
        🤖 Represented <strong>Team Vortex</strong> in the
        robotics competition.
      </li>

      <li>
        🏆 Competed at the technical festival hosted by
        <strong> IIT Patna</strong>.
      </li>

      <li>
        🚀 Demonstrated robotics engineering, teamwork,
        and technical problem-solving skills.
      </li>
    </ul>
  </div>
</motion.div>
</motion.section>
</motion.section>


{/* Resume */}
<motion.section
  id="resume"
  className="py-24 w-full max-w-6xl mx-auto px-6"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.2 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-4">
    Resume
  </h2>

  <p className="text-center text-gray-400 mb-10">
    Preview my resume below or open the full version in a new tab.
  </p>

  {/* Resume Preview Box */}
  <div className="relative w-full rounded-2xl border border-purple-500/40 bg-black/40 backdrop-blur-md shadow-[0_0_35px_rgba(168,85,247,0.15)]">

    {/* Preview Header */}
    <div className="flex items-center justify-between px-5 py-3 border-b border-purple-500/20 bg-purple-500/5">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-red-500/70"></span>
        <span className="w-3 h-3 rounded-full bg-yellow-500/70"></span>
        <span className="w-3 h-3 rounded-full bg-green-500/70"></span>
        <span className="ml-3 text-sm text-gray-400">
          Ratnadip Roy — Resume
        </span>
      </div>

      <span className="text-xs text-purple-400">
        PDF Preview
      </span>
    </div>

   <div
  className="
    relative
    w-full
    h-[700px]
    rounded-2xl
    overflow-hidden
    border
    border-purple-500/40
    bg-black/40
    shadow-[0_0_25px_rgba(168,85,247,0.35),0_0_60px_rgba(147,51,234,0.2)]
  "
>
  {/* Purple ambient glow */}
  <div
    className="
      pointer-events-none
      absolute
      -inset-10
      rounded-3xl
      bg-purple-600/20
      blur-3xl
    "
  />

  {/* Resume PDF */}
  <iframe
    src="/GenCV.pdf"
    title="Ratnadip Roy Resume"
    className="relative z-10 w-full h-full border-0"
  />
</div>

  </div>

  {/* Resume Actions */}
  <div className="flex flex-wrap justify-center gap-4 mt-8">

    <a
      href="/GenCV.pdf"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 transition-all duration-300 text-white font-semibold shadow-lg shadow-purple-500/20"
    >
      <FaEye />
      View Full Resume
    </a>

    <a
      href="/GenCV.pdf"
      download="Ratnadip-Roy-Resume.pdf"
      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-purple-500/50 hover:bg-purple-500/10 transition-all duration-300 text-white font-semibold"
    >
      <FaDownload />
      Download Resume
    </a>

  </div>
</motion.section>

{/* Education */}
<motion.section
  id="education"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold text-center mb-12">
    Education
  </h2>

  <motion.div
  layout
style={{ perspective: 1000 }}
    initial={{
      opacity: 0,
      y: 40,
      scale: 0.96,
    }}
    whileInView={{
      opacity: 1,
      y: 0,
      scale: 1,
    }}
    whileHover={{
      y: -8,
      scale: 1.02,
    }}
    transition={{
      type: "spring",
      stiffness: 280,
      damping: 18,
    }}
    viewport={{ once: true }}
    className="relative overflow-hidden rounded-2xl bg-white/5 border border-white/10 p-8 hover:border-purple-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transition-all duration-500"
  >

    <motion.div
      className="absolute inset-0 bg-cover bg-center rounded-2xl"
      style={{
        backgroundImage: "url('/education-bg.jpg')",
        opacity: 0.65,
        filter: "brightness(1.45) contrast(1.15) saturate(1.1)",
      }}
      initial={{ scale: 1 }}
      whileHover={{ scale: 1.08 }}
      transition={{ duration: 0.6 }}
    />

    <div className="absolute inset-0 bg-black/45 rounded-2xl" />

    <div className="relative z-10">

      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">

        <div>

          <h3 className="text-3xl font-bold text-white">
            Bachelor of Technology (B.Tech)
          </h3>

          <p className="text-purple-400 font-medium mt-3">
            Computer Science & Engineering
          </p>

          <p className="text-purple-300 mt-2">
            Cloud Computing & Generative AI
          </p>

          <p className="text-gray-300 mt-4">
            Lovely Professional University, Punjab
          </p>

        </div>

        <motion.span
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className="mt-6 md:mt-0 px-5 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/30"
        >
          2025 – 2029
        </motion.span>

      </div>

      <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm hover:border-purple-500 transition duration-300">

        <h4 className="text-xl font-semibold text-white mb-4">
          📚 Relevant Coursework
        </h4>

        <ul className="space-y-3 text-gray-300">

          <li>• Cloud Computing</li>

          <li>• Generative AI</li>

          <li>• Database Management Systems</li>

          <li>• Data Structures & Algorithms</li>

          <li>• Object-Oriented Programming</li>

          <li>• Software Engineering</li>

        </ul>

      </div>

      <div className="bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm hover:border-purple-500 transition duration-300">

        <h4 className="text-xl font-semibold text-white mb-4">
          🚀 Areas of Interest
        </h4>

        <ul className="space-y-3 text-gray-300">

          <li>• Artificial Intelligence</li>

          <li>• Cloud Computing</li>

          <li>• Full Stack Development</li>

          <li>• Internet of Things (IoT)</li>

          <li>• Software Engineering</li>

          <li>• Problem Solving</li>

        </ul>

      </div>

    </div>
        </div>
  </motion.div>

      {/* Higher Secondary & Secondary Education */}
      <div className="grid md:grid-cols-2 gap-6 mt-8">

        {/* Higher Secondary */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -8, scale: 1.02 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-2xl bg-white/5 border border-white/10 p-8 hover:border-purple-500 transition-all duration-300 shadow-[0_0_25px_rgba(168,85,247,0.15)] hover:shadow-[0_0_35px_rgba(168,85,247,0.35)]"
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center rounded-2xl"
            style={{
              backgroundImage: "url('/TIGPS.jpeg')",
              opacity: 0.55,
              filter: "brightness(0.8) contrast(1.1)",
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/55 rounded-2xl" />

          {/* Content */}
          <div className="relative z-10">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h3 className="text-3xl font-bold text-white">
                  Higher Secondary Education
                </h3>

                <p className="text-purple-400 font-medium mt-3">
                  Science
                </p>

                <p className="text-gray-300 mt-2">
                  Techno India Group Public School
                </p>
              </div>

              <span className="px-5 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/20 whitespace-nowrap">
                2023 – 2025
              </span>
            </div>

            <div className="mt-6 bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm">
              <h4 className="text-xl font-semibold text-white mb-3">
                📚 Academic Details
              </h4>

              <ul className="space-y-2 text-gray-300">
                <li>• Higher Secondary Education</li>
                <li>• Percentage: 75.0%</li>
                <li>• May 2024 – March 2025</li>
              </ul>
            </div>

          </div>
        </motion.div>


        {/* Secondary */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -8, scale: 1.02 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative overflow-hidden rounded-2xl bg-white/5 border border-white/10 p-8 hover:border-purple-500 transition-all duration-300 shadow-[0_0_25px_rgba(168,85,247,0.15)] hover:shadow-[0_0_35px_rgba(168,85,247,0.35)]"
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center rounded-2xl"
            style={{
              backgroundImage: "url(\"/st.paul's school.jpg\")",
              opacity: 0.55,
              filter: "brightness(0.8) contrast(1.1)",
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/55 rounded-2xl" />

          {/* Content */}
          <div className="relative z-10">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h3 className="text-3xl font-bold text-white">
                  Secondary Education
                </h3>

                <p className="text-purple-400 font-medium mt-3">
                  Secondary School
                </p>

                <p className="text-gray-300 mt-2">
                  St. Paul's School
                </p>
              </div>

              <span className="px-5 py-2 rounded-full border border-purple-500 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/20 whitespace-nowrap">
                2022 – 2023
              </span>
            </div>

            <div className="mt-6 bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm">
              <h4 className="text-xl font-semibold text-white mb-3">
                📚 Academic Details
              </h4>

              <ul className="space-y-2 text-gray-300">
                <li>• Secondary Education</li>
                <li>• Percentage: 89.41%</li>
                <li>• May 2022 – March 2023</li>
              </ul>
            </div>

          </div>
        </motion.div>

      </div>

</motion.section>
   


    {/* Contact */}
<motion.section
  id="contact"
  className="py-24 w-full max-w-6xl"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.25 }}
  transition={{ duration: 0.7 }}
>
  <h2 className="text-4xl font-bold mb-12">
    Contact Me
  </h2>
  {/* Open to Opportunities */}
<div className="mb-10">
<div
className="relative overflow-hidden rounded-2xl
border border-purple-500/40
shadow-[0_0_25px_rgba(168,85,247,0.35)]
p-6 text-center
isolate
hover:border-purple-400
hover:shadow-[0_0_25px_rgba(168,85,247,0.35)]
hover:scale-[1.02]
transition duration-300"
>
  <div
className="absolute inset-0 bg-cover bg-center rounded-2xl"
style={{
backgroundImage:"url('/contact-open-opportunities-bg.jpg')",
opacity:0.40,
filter:"brightness(1.35)",
transform:"scale(1.02)",
}}
/>

<div className="absolute inset-0 rounded-2xl bg-black/45" />

<div className="relative z-10">
    <div className="flex justify-center items-center gap-2 mb-3">
      <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>

      <h3 className="text-2xl font-bold text-white">
        Open to Opportunities
      </h3>
    </div>

    <p className="text-sm md:text-base text-gray-300 leading-6 md:leading-7 max-w-2xl mx-auto">
      Currently seeking internship opportunities, open-source collaborations,
      and innovative software development projects in
      <span className="text-purple-400 font-semibold">
        {" "}Cloud Computing, Generative AI, and Full Stack Development.
      </span>
    </p>
</div>
  </div>
</div>
<div className="grid lg:grid-cols-2 gap-8 mt-10">

  {/* LEFT CARD */}
<div
className="relative overflow-hidden rounded-2xl border border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.35)] isolate hover:border-purple-500 hover:shadow-[0_0_35px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition duration-300"
>
  <div
className="absolute inset-0 bg-cover bg-center rounded-2xl"
style={{
backgroundImage:"url('/contact-information-bg.jpg')",
opacity:0.40,
filter:"brightness(1.35)",
transform:"scale(1.02)",
}}
/>

<div className="absolute inset-0 rounded-2xl bg-black/45"/>

<div className="relative z-10 p-8">
    <h3 className="text-2xl font-bold mb-8">
      Contact Information
    </h3>

    <div className="space-y-7">

      <div className="flex items-center gap-4">
        <FaEnvelope className="text-blue-400 text-2xl" />
        <div>
          <p className="text-sm text-gray-400">Email</p>

         <a
         href={`mailto:${email}`}
         className="hover:text-blue-400"
        >
         
         {email}

         </a>
          
        </div>
      </div>

      <div className="flex items-center gap-4">
        <FaPhone className="text-green-400 text-2xl" />
        <div>
         <p className="text-sm text-gray-400">Phone</p>

        <a
          href={`tel:${phone}`}
          className="hover:text-green-400"
          >
           
           {phone}

            </a>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <FaMapMarkerAlt className="text-red-400 text-2xl" />
        <div>
          <p className="text-sm text-gray-400">Location</p>
          <a
            href="https://maps.google.com/?q=Lovely+Professional+University+Punjab"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-red-400"
          >
            Lovely Professional University, Punjab
          </a>
        </div>
      </div>

    </div>
</div>
  </div>

  {/* RIGHT CARD */}
<div
className="relative overflow-hidden rounded-2xl border border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.35)] isolate hover:border-purple-500 hover:shadow-[0_0_35px_rgba(168,85,247,0.6)] hover:scale-[1.02] transition duration-300"
>
  <div
className="absolute inset-0 bg-cover bg-center rounded-2xl"
style={{
backgroundImage:"url('/contact-connect-bg.jpg')",
opacity:0.40,
filter:"brightness(1.35)",
transform:"scale(1.02)",
}}
/>

<div className="absolute inset-0 rounded-2xl bg-black/45"/>

<div className="relative z-10 p-8">
    <h3 className="text-2xl font-bold mb-8">
      Connect With Me
    </h3>

    <div className="space-y-7">

      <div className="flex items-center gap-4">
        <FaLinkedin className="text-blue-500 text-2xl" />

        <div>
          <p className="text-sm text-gray-400">LinkedIn</p>

          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-400"
          >
            View LinkedIn Profile
          </a>
        </div>

      </div>

      <div className="flex items-center gap-4">

        <FaGithub className="text-white text-2xl" />

        <div>

          <p className="text-sm text-gray-400">GitHub</p>

          <a
           href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-400"
          >
           View GitHub Profile
          </a>

        </div>
</div>
      </div>


    <div className="flex flex-wrap gap-4 mt-8">

  {/* Preview Resume */}
  <a
    href="/GenCV.pdf"
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center gap-2 px-5 py-3 rounded-xl border border-purple-500 text-white hover:bg-purple-600 hover:border-purple-600 transition-all duration-300
hover:scale-105 font-semibold"
  >
    <FaEye />
    Preview Resume
  </a>

  {/* Download Resume */}
  <a
    href="/GenCV.pdf"
    download
    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition-all duration-300
hover:scale-105 font-semibold text-white"
  >
    <FaDownload />
    Download Resume
  </a>

</div>
    </div>
  </div>
</div>
</motion.section>

{/* ================= SEND MESSAGE ================= */}
<motion.section
  id="message"
  className="py-24 w-full max-w-6xl mx-auto"
  initial={{ opacity: 0, y: 60 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.7 }}
>
  <div
    className="relative overflow-hidden rounded-3xl border border-cyan-500/40 bg-white/5 backdrop-blur-xl shadow-[0_0_35px_rgba(34,211,238,0.35)]"
  >
    {/* Background */}
    <div
      className="absolute inset-0 bg-cover bg-center"
      style={{
        backgroundImage: "url('/contact-form-bg.jpg')",
        opacity: 0.28,
        filter: "brightness(1.15)",
        transform: "scale(1.02)",
      }}
    />

    <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/70 via-black/70 to-slate-950/80" />

    <div className="relative z-10 p-10">

      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500 flex items-center justify-center text-3xl shadow-lg shadow-cyan-500/40">
          💬
        </div>

        <div>
          <h2 className="text-4xl font-bold text-white">
            Send Me A Message
          </h2>

          <p className="text-gray-300 mt-2">
            Have an internship opportunity, project idea or collaboration?
            Fill out the form below and I'll get back to you shortly.
          </p>
        </div>
      </div>

      <form
  onSubmit={sendEmail}
  className="grid md:grid-cols-2 gap-6">

<input
  type="text"
  name="website"
  value={formData.website}
  onChange={(e) =>
    setFormData({ ...formData, website: e.target.value })
  }
  autoComplete="off"
  tabIndex={-1}
  className="hidden"
/>
        <input
         type="text"
         name="name"
value={formData.name}
onChange={handleChange}
         placeholder="Your Name"
         maxLength={50}
         required
          className={`rounded-xl bg-white/10 border p-4 text-white outline-none transition-all duration-300
${
  errors.name
    ? "border-red-500 focus:border-red-500"
    : formData.name.trim() !== ""
    ? "border-green-500 focus:border-green-500"
    : "border-white/20 focus:border-cyan-400"
}`}
        />
        {errors.name && (
  <p className="mt-2 text-sm text-red-400">
    {errors.name}
  </p>
)}

<div className="flex flex-col">
  <input
    name="email"
    value={formData.email}
    onChange={handleChange}
    type="email"
    maxLength={100}
    placeholder="Your Email"
    required
className={`rounded-xl bg-white/10 border p-4 text-white outline-none transition-all duration-300
${
  errors.email
    ? "border-red-500 focus:border-red-500"
    : formData.email.trim() !== "" && validateEmail(formData.email)
    ? "border-green-500 focus:border-green-500"
    : "border-white/20 focus:border-cyan-400"
}`}
  />

  {errors.email && (
    <p className="mt-2 text-sm text-red-400">
      {errors.email}
    </p>
  )}
</div>

        <input
          name="subject"
value={formData.subject}
onChange={handleChange}
          type="text"
          maxLength={100}
          placeholder="Subject"
          required
          className={`md:col-span-2 rounded-xl bg-white/10 border p-4 text-white outline-none transition-all duration-300
${
  errors.subject
    ? "border-red-500 focus:border-red-500"
    : formData.subject.trim() !== ""
    ? "border-green-500 focus:border-green-500"
    : "border-white/20 focus:border-cyan-400"
}`}
        />
        {errors.subject && (
  <p className="md:col-span-2 mt-2 text-sm text-red-400">
    {errors.subject}
  </p>
)}

        <textarea
          name="message"
value={formData.message}
onChange={handleChange}
          rows={7}
          maxLength={1000}
          placeholder="Write your message..."
          required
          className={`md:col-span-2 rounded-xl bg-white/10 border p-4 text-white outline-none resize-none transition-all duration-300
${
  errors.message
    ? "border-red-500 focus:border-red-500"
    : formData.message.trim() !== ""
    ? "border-green-500 focus:border-green-500"
    : "border-white/20 focus:border-cyan-400"
}`}
        />
        {errors.message && (
  <p className="md:col-span-2 mt-2 text-sm text-red-400">
    {errors.message}
  </p>
)}

        <button
          type="submit"
          disabled={sending || !isFormValid}
className={`md:col-span-2 py-4 rounded-xl text-lg font-bold transition-all duration-300
${
  sending || !isFormValid
    ? "bg-gray-600 text-gray-300 cursor-not-allowed opacity-60 shadow-none"
    : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-lg shadow-cyan-500/40 hover:scale-[1.02]"
}`}        >
          <>
  {sending ? (
    <>
      <span className="animate-spin inline-block mr-2">⏳</span>
      Sending...
    </>
  ) : (
    "🚀 Send Message"
  )}
</>
        </button>

      </form>

    </div>
  </div>
</motion.section>

<footer className="w-full py-8 text-center text-gray-500 border-t border-white/10 mt-12">
  <p>
    © 2026 Ratnadip Roy. All Rights Reserved.
  </p>
</footer>
{selectedImage && (
 <div
  className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
  onClick={() => setSelectedImage(null)}
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  }}
>
    <div
  className="relative inline-block"
  onClick={(e) => e.stopPropagation()}
>

<motion.button
    whileHover={{
        scale: 1.15,
        rotate: 90,
    }}
    whileTap={{
        scale: 0.9,
    }}
    onClick={() => setSelectedImage(null)}
    className="absolute top-5 right-5 z-50 w-12 h-12 rounded-full bg-black/80 text-white flex items-center justify-center"
>
    ✕
</motion.button>
<img
  src={selectedImage}
  alt="Certificate"
  className="
    w-[82vw]
    sm:w-[74vw]
    md:w-[64vw]
    lg:w-[56vw]
    xl:w-[52vw]
    h-auto
    object-contain
    rounded-xl
  "
/>
    </div>   
  </div>    
)}

<ProjectModal
  isOpen={selectedProject !== null}
  project={selectedProject}
  onClose={() => setSelectedProject(null)}
/>

    </main>
  );
}