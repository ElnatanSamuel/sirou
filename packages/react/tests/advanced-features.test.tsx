import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { useEffect } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import {
  AxionRouterProvider,
  useAxionRouter,
  useRouteTitle,
  useRouteAnalytics,
  useBreadcrumbs,
  AxionDevTools,
} from "../src/index.js";
import { defineRoutes } from "@axion/core";

const routes = defineRoutes({
  home: {
    path: "/",
    meta: { title: "Home Page" },
  },
  settings: {
    path: "/settings",
    meta: { title: "Settings Page" },
    children: {
      profile: {
        path: "/profile",
        meta: { title: "User Profile" },
      },
    },
  },
});

const TitleComp = () => {
  useRouteTitle("Default Title");
  return <div data-testid="title">Title Page</div>;
};

const AnalyticsComp = ({ onTrack }: { onTrack: any }) => {
  useRouteAnalytics(onTrack);
  return <div data-testid="analytics">Analytics Page</div>;
};

const BreadcrumbsComp = () => {
  const breadcrumbs = useBreadcrumbs();
  return (
    <nav data-testid="breadcrumbs">
      {breadcrumbs.map((b) => (
        <span key={b.path}>{b.label}</span>
      ))}
    </nav>
  );
};

describe("React Advanced Features", () => {
  beforeEach(() => {
    document.title = "Original Title";
  });

  it("should update document title using useRouteTitle", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AxionRouterProvider config={routes}>
          <Routes>
            <Route path="/" element={<TitleComp />} />
          </Routes>
        </AxionRouterProvider>
      </MemoryRouter>,
    );

    expect(document.title).toBe("Home Page");
  });

  it("should call analytics callback using useRouteAnalytics", () => {
    const track = vi.fn();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AxionRouterProvider config={routes}>
          <Routes>
            <Route path="/" element={<AnalyticsComp onTrack={track} />} />
          </Routes>
        </AxionRouterProvider>
      </MemoryRouter>,
    );

    expect(track).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "home",
        meta: expect.objectContaining({ title: "Home Page" }),
      }),
    );
  });

  it("should generate breadcrumbs using useBreadcrumbs", () => {
    render(
      <MemoryRouter initialEntries={["/settings/profile"]}>
        <AxionRouterProvider config={routes}>
          <Routes>
            <Route path="/settings/profile" element={<BreadcrumbsComp />} />
          </Routes>
        </AxionRouterProvider>
      </MemoryRouter>,
    );

    const breadcrumbs = screen.getByTestId("breadcrumbs");
    expect(breadcrumbs.textContent).toContain("Settings");
    expect(breadcrumbs.textContent).toContain("Profile");
  });

  it("should show devtools and allow opening/closing", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AxionRouterProvider config={routes}>
          <AxionDevTools />
        </AxionRouterProvider>
      </MemoryRouter>,
    );

    const trigger = screen.getByRole("button", { name: /axion devtools/i });
    await user.click(trigger);

    expect(screen.getByText("Axion DevTools")).toBeInTheDocument();
    expect(screen.getByText("home")).toBeInTheDocument();

    const close = screen.getByText("×");
    await user.click(close);

    expect(screen.queryByText("home")).not.toBeInTheDocument();
  });
});
