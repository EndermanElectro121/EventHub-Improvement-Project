
import { describe, it, expect } from "vitest";

import {
  validateRegisterInput,
} from "../validation.middleware";

describe("validateRegisterInput", () => {

  it("should successfully validate correct registration data", () => {

    // Arrange
    const name = "Volodymyr";
    const email = "test@example.com";
    const password = "Password123";

    // Act
    const result = validateRegisterInput(
      name,
      email,
      password
    );

    // Assert
    expect(result).toBeNull();
  });

  it("should reject registration with empty fields", () => {

    // Arrange
    const name = "";
    const email = "";
    const password = "";

    // Act
    const result = validateRegisterInput(
      name,
      email,
      password
    );

    // Assert
    expect(result).toBe(
      "Name, email and password are required"
    );
  });
  it("should accept a name with exactly 100 characters", () => {
    // Arrange
    const name = "A".repeat(100);
    const email = "test@example.com";
    const password = "Password123";

    // Act
    const result = validateRegisterInput(
      name,
      email,
      password
    );

    // Assert
    expect(result).toBeNull();
  });

  it("should reject a name with 101 characters", () => {
    // Arrange
    const name = "A".repeat(101);
    const email = "test@example.com";
    const password = "Password123";

    // Act
    const result = validateRegisterInput(
      name,
      email,
      password
    );

    // Assert
    expect(result).toBe(
      "Name must not exceed 100 characters"
    );
  });
});
