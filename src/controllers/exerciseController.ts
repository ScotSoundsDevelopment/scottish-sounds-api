import type { Request, Response } from "express";
import { exercises, type Exercise } from "../data/exercises.js";

// Removes the answer so it's never sent with the exercise data
const toPublicExercise = (exercise: Exercise) => ({
    id: exercise.id,
    title: exercise.title,
    description: exercise.description,
    videoUrl: exercise.videoUrl,
    audioUrl: exercise.audioUrl,
    difficultyLevel: exercise.difficultyLevel,
});

export const getExercises = (req: Request, res: Response) => {
    const level = req.query.level;

    // No level given, so return all exercises
    if (level === undefined) {
        res.json(exercises.map(toPublicExercise));
        return;
    }

    // e.g. ?level=1&level=2 isn't allowed
    if (typeof level !== "string") {
        res.status(400).json({ error: "Invalid level" });
        return;
    }

    const filtered = exercises.filter((exercise) => exercise.difficultyLevel === level);
    res.json(filtered.map(toPublicExercise));
};

export const getExerciseById = (req: Request, res: Response) => {
    const exercise = exercises.find((exercise) => exercise.id === req.params.exerciseId);

    if (!exercise) {
        res.status(404).json({ error: "Exercise not found" });
        return;
    }

    res.json(toPublicExercise(exercise));
};

// Placeholder
export const checkAnswer = (req: Request, res: Response) => {
    res.status(501).json({ error: "Not implemented yet" });
};

export const getAnswer = (req: Request, res: Response) => {
    const exercise = exercises.find((exercise) => exercise.id === req.params.exerciseId);

    if (!exercise) {
        res.status(404).json({ error: "Exercise not found" });
        return;
    }

    res.json({ answers: exercise.transcriptionSolution });
};