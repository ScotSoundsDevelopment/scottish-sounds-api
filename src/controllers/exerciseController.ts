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

const MAX_ANSWER_LENGTH = 50;

// Removes spaces and puts IPA symbols into the same Unicode format
const cleanAnswer = (answer: string) => answer.normalize("NFC").replace(/\s+/g, "");

// Splits an answer into characters, keeping diacritics with their letter
const splitCharacters = (answer: string) =>
    Array.from(new Intl.Segmenter().segment(answer), (part) => part.segment);

// Compares the student's answer with one accepted answer, character by character
const compareAnswer = (studentChars: string[], solutionChars: string[]) => {
    const characters = studentChars.map((char, i) => ({
        char,
        correct: char === solutionChars[i],
    }));
    const correctCount = characters.filter((c) => c.correct).length;

    return {
        correct: studentChars.length === solutionChars.length && correctCount === solutionChars.length,
        correctCount,
        totalCount: solutionChars.length,
        characters,
    };
};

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

export const getAnswer = (req: Request, res: Response) => {
    const exercise = exercises.find((exercise) => exercise.id === req.params.exerciseId);

    if (!exercise) {
        res.status(404).json({ error: "Exercise not found" });
        return;
    }

    res.json({ answers: exercise.transcriptionSolution });
};

export const checkAnswer = (req: Request, res: Response) => {
    const exercise = exercises.find((exercise) => exercise.id === req.params.exerciseId);

    if (!exercise) {
        res.status(404).json({ error: "Exercise not found" });
        return;
    }

    const answer = req.body?.answer;

    if (typeof answer !== "string") {
        res.status(400).json({ error: "Answer is required" });
        return;
    }

    const cleaned = cleanAnswer(answer);

    if (cleaned.length === 0) {
        res.status(400).json({ error: "Answer is empty" });
        return;
    }

    if (cleaned.length > MAX_ANSWER_LENGTH) {
        res.status(400).json({ error: "Answer is too long" });
        return;
    }

    const studentChars = splitCharacters(cleaned);

    // Check against every accepted answer
    const results = exercise.transcriptionSolution.map((solution) =>
        compareAnswer(studentChars, splitCharacters(cleanAnswer(solution)))
    );

    // Use an exact match if there is one, otherwise the closest match
    const best =
        results.find((result) => result.correct) ??
        results.reduce((best, result) => (result.correctCount > best.correctCount ? result : best));

    res.json(best);
};