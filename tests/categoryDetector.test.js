import { describe, it, expect } from "vitest";
import { detectCategory } from "../src/utils/categoryDetector.js";

describe("detectCategory", () => {
    it("returns empty array for non-tech article titles", () => {
        // Validates zero-match guard in automator — non-tech articles must produce []
        expect(detectCategory("History of the Roman Empire")).toEqual([]);
    });

    it("detects a single matching category", () => {
        const result = detectCategory("Deep learning in medical imaging");
        expect(result).toContain("AI & Machine Learning");
        expect(result).toHaveLength(1);
    });

    it("detects multiple categories when title spans domains", () => {
        // "AI programming framework" hits both AI and Programming keyword lists
        const result = detectCategory("AI programming framework for deep learning");
        expect(result).toContain("AI & Machine Learning");
        expect(result).toContain("Programming & Software");
    });

    it("is case-insensitive — matches uppercase titles", () => {
        expect(detectCategory("ARTIFICIAL INTELLIGENCE overview")).toContain("AI & Machine Learning");
    });

    it("detects Data Science keywords", () => {
        expect(detectCategory("Introduction to pandas and data engineering")).toContain("Data Science");
    });

    it("detects Web & Cloud keywords", () => {
        expect(detectCategory("Kubernetes cluster autoscaling guide")).toContain("Web & Cloud");
    });

    it("detects Hardware & Systems via 'tech' subword matching 'technical' and 'technician'", () => {
        // 'tech' catches any word-form (technical, technician, technology) without exhaustive enumeration;
        // toLowerCase() in detectCategory handles capitalisation before the includes() check
        expect(detectCategory("Association of Scientific, Technical, and Managerial Staffs")).toContain("Hardware & Systems");
    });

    it("detects Hardware & Systems for articles mentioning 'computer' roles", () => {
        // Covers the real-world gap: trade-union/org titles that include 'Computer Staff'
        // don't name a specific technology but still signal a tech-adjacent domain
        expect(detectCategory("Association of Professional, Executive, Clerical, and Computer Staff")).toContain("Hardware & Systems");
    });

    it("detects Programming & Software via 'computer science' keyword", () => {
        expect(detectCategory("Introduction to Computer Science")).toContain("Programming & Software");
    });
});
