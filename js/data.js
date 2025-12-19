// Data Control Center
// Manage all content here. No need to touch HTML.

const portfolioData = {
    personalInfo: {
        name: "Ahmed Mohamed Bakr",
        titles: ["Veterinarian", "Creative Designer", "Business Specialist"],
        // You can change the file extension here (e.g., 'profile.png', 'me.jpg')
        profileImage: "profile.png",
        linkedin: "https://linkedin.com/in/ahmed-bakr-vet"
    },
    vet: [
        {
            id: 1,
            title: "Clinical Study Case",
            file: "vet-placeholder-1.jpg",
            desc: "Research on feline nutrition.",
            type: "image"
        },
        {
            id: 2,
            title: "Surgical Procedure",
            file: "vet-placeholder-2.jpg",
            desc: "Orthopedic surgery assistance.",
            type: "image"
        },
        {
            id: 3,
            title: "Surgical preparation",
            file: "vet.jpg",
            desc: "Orthopedic surgery assistance.",
            type: "image"
        }
    ],
    creative: [
        {
            id: 1,
            title: "Clinic Promotion",
            file: "creative-poster-1.jpg",
            desc: "Social media campaign design.",
            type: "image"
        },
        {
            id: 2,
            title: "Logo Design",
            file: "logo-concept.jpg",
            desc: "Brand identity for PetCare.",
            type: "image"
        }
    ],
    videos: [
        {
            id: 1,
            title: "فيلم وثائقي قصير",
            file: "https://youtu.be/8qw9ZxfF5eM?si=1wOWLrLqWCr4OOzh", // Replace with real ID if available
            desc: "ثمن الصمت.",
            type: "video",
            isShort: false
        },
        {
            id: 2,
            title: "تجربة البيضة",
            file: "https://youtube.com/shorts/8dN9scd4QsA?si=TS5IB4HNV1MmC9B6",
            desc: "تجارب علمية.",
            type: "video",
            isShort: true
        },
        {
            id: 3,
            title: "Local Montage",
            file: "celebration.mp4", // Kept original local file for safety
            desc: "Edited in CapCut. Public health awareness.",
            type: "video",
            isShort: false
        }
    ],
    business: [
        {
            id: 1,
            title: "Medical Resume",
            file: "medical-resume.pdf",
            type: "CV",
            icon: "file-pdf"
        },
        {
            id: 2,
            title: "Q3 Strategy Presentation",
            file: "strategy-q3.pptx",
            type: "PPT",
            icon: "file-powerpoint"
        },
        {
            id: 3,
            title: "Market Analysis",
            file: "market-analysis.pdf",
            type: "PDF",
            icon: "file-alt"
        }
    ]
};

// Expose to global scope for main.js to use
window.portfolioData = portfolioData;
