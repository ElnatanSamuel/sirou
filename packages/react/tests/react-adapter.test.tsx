import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { defineRoutes } from "@sirou/core";
import {
  SirouRouterProvider,
  useSirouRouter,
  SirouLink,
  useSirouParams,
} from "../src/index.js";

describe("Sirou React Adapter", () => {
  const routes = defineRoutes({
    home: { path: "/" },
    user: {
      path: "/user/:id",
      params: { id: "string" },
    },
  });

  const Home = () => {
    const router = useSirouRouter();
    return (
      <div>
        <h1>Home</h1>
        <SirouLink to="user" params={{ id: "123" }}>
          Go to Profile
        </SirouLink>
        <button onClick={() => router.go("user", { id: "456" })}>
          Navigate Programmatically
        </button>
      </div>
    );
  };

  const UserProfile = () => {
    const { id } = useSirouParams<typeof routes, "user">();
    return <div>User: {id}</div>;
  };

  it("should render SirouLink with correct href", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <SirouRouterProvider config={routes}>
          <Home />
        </SirouRouterProvider>
      </MemoryRouter>,
    );

    const link = screen.getByText("Go to Profile");
    expect(link.getAttribute("href")).toBe("/user/123");
  });

  it("should navigate programmatically using useSirouRouter", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <SirouRouterProvider config={routes}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/user/:id" element={<UserProfile />} />
          </Routes>
        </SirouRouterProvider>
      </MemoryRouter>,
    );

    const button = screen.getByText("Navigate Programmatically");
    button.click();

    // In a real app with navigation, we'd wait for the screen update
    // But since router.go calls navigate inside, and navigate updates RR state...
    expect(await screen.findByText("User: 456")).toBeDefined();
  });
});
