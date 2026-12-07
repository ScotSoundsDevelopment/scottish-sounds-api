// Matches the Exercise schema in nosql-schema.md
export interface Exercise {
    id: string;
    title: string;
    description: string;
    videoUrl: string;
    audioUrl: string;
    transcriptionSolution: string[];
    difficultyLevel: string;
}

// Hard-coded test data until the database is connected
export const exercises: Exercise[] = [
    {
        id: "1",
        title: "Loch",
        description: "Transcribe the word you hear",
        videoUrl: "loch.mp4",
        audioUrl: "loch.mp3",
        transcriptionSolution: ["lɔx"],
        difficultyLevel: "1",
    },
    {
        id: "2",
        title: "Bairn",
        description: "Transcribe the word you hear",
        videoUrl: "bairn.mp4",
        audioUrl: "bairn.mp3",
        transcriptionSolution: ["bern"],
        difficultyLevel: "1",
    },
    {
        id: "3",
        title: "Dreich",
        description: "Transcribe the word you hear",
        videoUrl: "dreich.mp4",
        audioUrl: "dreich.mp3",
        transcriptionSolution: ["drix"],
        difficultyLevel: "2",
    },
];