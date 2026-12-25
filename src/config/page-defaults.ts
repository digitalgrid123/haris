import type { ProjectContent } from "./work.ts";

export const pageDefaults = {
  "about": {
    "title": "Hi, I'm Haris!",
    "lead": "I build thoughtful web experiences that feel simple and work well.",
    "biography": "I'm Muhammad Haris, a software engineer in Lahore. This is my space for the things I build, the problems I work through, and what I learn along the way.",
    "philosophy": "For me, good software starts with understanding people and turning complex problems into clear, useful experiences. Let's build something worth using.",
    "portrait": "/images/haris-color.webp",
    "portraitAlt": "Haris",
    "industries": [
      "AI",
      "B2B",
      "SaaS",
      "Transportation",
      "Healthcare",
      "Fintech",
      "Crypto"
    ],
    "travel": [
      "Places coming soon",
      "? more to explore ??"
    ],
    "interests": [
      "AI",
      "Interactions",
      "Motion Design",
      "Bikes",
      "Hip-Hop",
      "Art",
      "Visual Design",
      "Storytelling",
      "Travel",
      "Cultures",
      "History",
      "(Geo)Politics",
      "Economics"
    ],
    "inspirations": [
      "Useful Products",
      "Simple Ideas",
      "Good Design",
      "Thoughtful Details",
      "Creative People",
      "Open Source",
      "Books",
      "New Perspectives"
    ],
    "listeningTitle": "Listening Today",
    "spotify": "https://open.spotify.com/embed/track/2PGspMqtaZGhs7nFaHolmJ",
    "seo": {
      "title": "About Muhammad Haris | Software Engineer",
      "description": "I'm Muhammad Haris, a software engineer at BJS Soft Solutions in Lahore. I build with React, Next.js and Node.js, and care about fast, pixel-accurate UI.",
      "keywords": [] as string[],
      "socialTitle": "",
      "socialDescription": "",
      "image": "",
      "imageAlt": "",
      "index": true,
      "follow": true
    }
  },
  "resume": {
    "name": "Haris",
    "role": "Software Engineer",
    "experience": "4+ Years Experience",
    "kicker": "Thoughtful code. Useful experiences.",
    "portrait": "/images/haris-editorial-color-v2.webp",
    "portraitAlt": "Haris",
    "sections": [
      {
        "enabled": true,
        "title": "Work Experience",
        "entries": [
          {
            "projectId": "",
            "date": "4+ years of experience",
            "enabled": true,
            "title": "Software Engineer",
            "subtitle": "Professional experience",
            "description": "Building thoughtful web experiences for people and businesses. Detailed roles, employers, and achievements will be added here.",
            "tags": [
              "Software Development",
              "Web Experiences",
              "Problem Solving"
            ]
          }
        ]
      },
      {
        "enabled": true,
        "title": "Projects",
        "entries": [] as { projectId: string; date: string; enabled: boolean; title: string; subtitle: string; description: string; tags: string[] }[]
      },
      {
        "enabled": true,
        "title": "Certifications",
        "entries": [
          {
            "projectId": "",
            "date": "To be added",
            "enabled": true,
            "title": "Certifications & courses",
            "subtitle": "Details coming soon",
            "description": "Verified courses, credentials, and certificate links will appear here.",
            "tags": [] as string[]
          }
        ]
      },
      {
        "enabled": true,
        "title": "Education",
        "entries": [
          {
            "projectId": "",
            "date": "To be added",
            "enabled": true,
            "title": "Education details",
            "subtitle": "Details coming soon",
            "description": "Degree, institution, and study dates will be added here.",
            "tags": [] as string[]
          }
        ]
      }
    ],
    "skills": [
      {
        "enabled": true,
        "title": "Development",
        "tags": [
          "Web Experiences",
          "Responsive Interfaces",
          "Reusable Components",
          "Problem Solving"
        ]
      },
      {
        "enabled": true,
        "title": "Quality",
        "tags": [
          "Accessibility",
          "Performance",
          "Usability",
          "Clean Code"
        ]
      },
      {
        "enabled": true,
        "title": "Collaboration",
        "tags": [
          "Clear Communication",
          "Documentation",
          "Feedback",
          "Continuous Learning"
        ]
      }
    ],
    "interests": [
      "AI",
      "Interactions",
      "Motion Design",
      "Bikes",
      "Hip-Hop",
      "Art",
      "Visual Design",
      "Storytelling",
      "Travel",
      "Cultures",
      "History",
      "(Geo)Politics",
      "Economics"
    ],
    "seo": {
      "title": "Resume | Muhammad Haris, Software Engineer",
      "description": "Resume of Muhammad Haris: software engineer at BJS Soft Solutions, previously frontend developer at M2Logix and Sinecure. Skills, projects and education.",
      "keywords": [] as string[],
      "socialTitle": "",
      "socialDescription": "",
      "image": "",
      "imageAlt": "",
      "index": true,
      "follow": true
    }
  },
  "photos": {
    "title": "My Photos",
    "caption": "[ Moments worth keeping ]",
    "mascot": "/images/haris-photos-mascot.webp",
    "items": [
      {
        "src": "/images/photos/sample-1.webp",
        "alt": "Sunlight filtering through a green forest",
        "width": 900,
        "height": 599,
        "album": "Nature studies",
        "placeholder": true
      },
      {
        "src": "/images/photos/sample-2.webp",
        "alt": "A rugged mountain peak beneath a pale sky",
        "width": 900,
        "height": 600,
        "album": "Nature studies",
        "placeholder": true
      },
      {
        "src": "/images/photos/sample-3.webp",
        "alt": "Mist drifting over a green mountain valley",
        "width": 900,
        "height": 536,
        "album": "Nature studies",
        "placeholder": true
      },
      {
        "src": "/images/photos/sample-4.webp",
        "alt": "An open landscape in soft natural light",
        "width": 900,
        "height": 600,
        "album": "Nature studies",
        "placeholder": true
      },
      {
        "src": "/images/photos/sample-5.webp",
        "alt": "A snowy mountain under a starry night sky",
        "width": 900,
        "height": 601,
        "album": "Nature studies",
        "placeholder": true
      },
      {
        "src": "/images/photos/sample-6.webp",
        "alt": "Wildlife among trees in a quiet woodland",
        "width": 900,
        "height": 1485,
        "album": "Nature studies",
        "placeholder": true
      }
    ],
    "seo": {
      "title": "Photos | Haris",
      "description": "A space for moments, places, and little things worth noticing. Haris's photo gallery.",
      "keywords": [] as string[],
      "socialTitle": "",
      "socialDescription": "",
      "image": "",
      "imageAlt": "",
      "index": true,
      "follow": true
    }
  },
  "work": {
    "featuredProjects": "",
    "badge": "My work",
    "title": "Projects",
    "titleEnd": "Case studies.",
    "description": "A collection of projects and case studies, shared as they are ready.",
    "eyebrow": "My work",
    "heading": "Selected Work",
    "note": "Projects and case studies will be shared here.",
    "seo": {
      "title": "Selected Work | Haris",
      "description": "Projects and case studies by Haris, shared as they are ready.",
      "keywords": [] as string[],
      "socialTitle": "",
      "socialDescription": "",
      "image": "",
      "imageAlt": "",
      "index": true,
      "follow": true
    }
  },
  "projects": {
    "items": [] as ProjectContent[]
  }
};
