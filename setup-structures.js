import fs from "fs"
import path from "path"

const structure = {
  public: {
    icons: {
      "icon-192.png": "",
      "icon-512.png": "",
    },
    "manifest.json": "",
  },

  src: {
    lib: {
      "supabase.js": "",
      "constants.js": "",
    },

    features: {
      auth: {
        "LoginPage.jsx": "",
        "useAuth.js": "",
      },
      tasks: {
        "TaskCard.jsx": "",
        "TaskForm.jsx": "",
        "TaskList.jsx": "",
        "useTasks.js": "",
      },
      notes: {
        "NoteCard.jsx": "",
        "NoteForm.jsx": "",
        "NoteList.jsx": "",
        "useNotes.js": "",
      },
      chat: {
        "ChatDrawer.jsx": "",
        "MessageBubble.jsx": "",
        "ChatInput.jsx": "",
        "useChat.js": "",
      },
      challenges: {
        "ChallengeCard.jsx": "",
        "ChallengeForm.jsx": "",
        "ChallengeStrip.jsx": "",
        "useChallenges.js": "",
      },
      syllabus: {
        "SyllabusView.jsx": "",
        "SubjectEditor.jsx": "",
        "SyllabusSummary.jsx": "",
        "useSyllabus.js": "",
      },
      files: {
        "FilesView.jsx": "",
        "useFiles.js": "",
      },
      resources: {
        "ResourcesView.jsx": "",
        "useResources.js": "",
      },
    },

    shared: {
      components: {
        "Navbar.jsx": "",
        "BottomBar.jsx": "",
        "HamburgerMenu.jsx": "",
        "Button.jsx": "",
        "Modal.jsx": "",
        "Badge.jsx": "",
        "AIButton.jsx": "",
        "AIDrawer.jsx": "",
      },
      hooks: {
        "useCurrentUser.js": "",
        "useRealtimeListener.js": "",
      },
    },

    layouts: {
      "MainLayout.jsx": "",
    },

    pages: {
      "WorkspacePage.jsx": "",
      "SyllabusPage.jsx": "",
      "FilesPage.jsx": "",
      "ResourcesPage.jsx": "",
    },

    styles: {
      "index.css": "",
    },

    "App.jsx": "",
    "main.jsx": "",
  },

  ".env": "",
  ".gitignore": "",
}

function createStructure(base, obj) {
  Object.entries(obj).forEach(([key, value]) => {
    const fullPath = path.join(base, key)

    if (typeof value === "string") {
      fs.writeFileSync(fullPath, value)
    } else {
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true })
      }
      createStructure(fullPath, value)
    }
  })
}

createStructure(".", structure)

console.log("✅ Full project structure created successfully!")