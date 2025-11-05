import React from "react";
import { describe, test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import UserDetails from "../components/UserDetails";


describe("UserDetails Component", () => {

    // test 1: Check what happens when no user data is provided
    test("renders nothing when no user is passed", () => {
        const { container } = render(<UserDetails user={null} />); // render the component with user set to null
        expect(container.firstChild).toBeNull();    // expect the component to render nothing (empty container)
    });

    // test 2: Check that the component correctly shows user information
    test("renders user details correctly", () => {
        // create a sample user object to test with
        const mockUser = {
            first_name: "Alice",
            last_name: "Smith",
            email: "alice@example.com",
            username: "asmith",
        };

        render(<UserDetails user={mockUser} />); // render the component with the sample user

        expect(screen.getByText("User Details")).toBeInTheDocument(); // check that heading appears

        // check that each user detail label and value is displayed correctly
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
