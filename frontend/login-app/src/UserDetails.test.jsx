import React from "react";
import { describe, test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import UserDetails from "./UserDetails";


describe("UserDetails Component", () => {
    test("renders nothing when no user is passed", () => {
        const { container } = render(<UserDetails user={null} />);
        expect(container.firstChild).toBeNull();
    });

    test("renders user details correctly", () => {
        const mockUser = {
            first_name: "Alice",
            last_name: "Smith",
            email: "alice@example.com",
            username: "asmith",
        };

        render(<UserDetails user={mockUser} />);

        // Heading check
        expect(screen.getByText("User Details")).toBeInTheDocument();

        // Each key-value pair
        expect(screen.getByText("First Name")).toBeInTheDocument();
        expect(screen.getByText("Alice")).toBeInTheDocument();

        expect(screen.getByText("Last Name")).toBeInTheDocument();
        expect(screen.getByText("Smith")).toBeInTheDocument();

        expect(screen.getByText("Email")).toBeInTheDocument();
        expect(screen.getByText("alice@example.com")).toBeInTheDocument();

        expect(screen.getByText("Username")).toBeInTheDocument();
        expect(screen.getByText("asmith")).toBeInTheDocument();
    });
});
