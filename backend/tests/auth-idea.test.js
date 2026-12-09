
import request from "supertest";
import mongoose from "mongoose";
import "dotenv/config";

import app from "../app.js";
import User from "../model/User.js";
import Idea from "../model/Idea.js";

const userOne = {
    name: "Test User One",
    email: "testone@example.com",
    password: "password123"
};

const userTwo = {
    name: "Test User Two",
    email: "testtwo@example.com",
    password: "password123"
};

const ideaData = {
    title: "Smart Campus App",
    description: "An application for managing campus activities",
    features: ["Event management", "Attendance tracking"],
    category: "Education"
};

// Get login cookie
const getCookie = (response) => {
    return response.headers["set-cookie"][0].split(";")[0];
};

// Register a user and get cookie
const registerAndLogin = async (user) => {
    const response = await request(app)
        .post("/api/auth/register")
        .send(user);

    return getCookie(response);
};

// Connect to separate test database
beforeAll(async () => {
    process.env.JWT_SECRET = "test_secret_key";

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: "innovatecheck_test"
    });
}, 60000);

// Clear test data after every test
afterEach(async () => {
    await User.deleteMany({});
    await Idea.deleteMany({});
});

// Disconnect after all tests
afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
});

// AUTHENTICATION TESTS
describe("Authentication Routes", () => {

    test("should register a new user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send(userOne);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.user.email).toBe(userOne.email);
        expect(response.body.user.password).toBeUndefined();
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("should prevent duplicate registration", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(userOne);

        const response = await request(app)
            .post("/api/auth/register")
            .send(userOne);

        expect(response.statusCode).toBe(409);
    });

    test("should login with correct credentials", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(userOne);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userOne.email,
                password: userOne.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("should reject incorrect password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(userOne);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userOne.email,
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
    });

    test("should reject access without login", async () => {
        const response = await request(app)
            .get("/api/ideas");

        expect(response.statusCode).toBe(401);
    });

    test("should return the logged-in user", async () => {
        const cookie = await registerAndLogin(userOne);

        const response = await request(app)
            .get("/api/auth/me")
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.user.email).toBe(userOne.email);
    });

});

// IDEA CRUD TESTS
describe("Idea CRUD Routes", () => {

    test("should create an idea", async () => {
        const cookie = await registerAndLogin(userOne);

        const response = await request(app)
            .post("/api/ideas")
            .set("Cookie", cookie)
            .send(ideaData);

        expect(response.statusCode).toBe(201);
        expect(response.body.idea.title).toBe(ideaData.title);
    });

    test("should get all ideas", async () => {
        const cookie = await registerAndLogin(userOne);

        await request(app)
            .post("/api/ideas")
            .set("Cookie", cookie)
            .send(ideaData);

        const response = await request(app)
            .get("/api/ideas")
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.count).toBe(1);
    });

    test("should get only the logged-in user's ideas", async () => {
        const cookie = await registerAndLogin(userOne);

        await request(app)
            .post("/api/ideas")
            .set("Cookie", cookie)
            .send(ideaData);

        const response = await request(app)
            .get("/api/ideas/my-ideas")
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.count).toBe(1);
    });

    test("should update an idea", async () => {
        const cookie = await registerAndLogin(userOne);

        const created = await request(app)
            .post("/api/ideas")
            .set("Cookie", cookie)
            .send(ideaData);

        const ideaId = created.body.idea._id;

        const response = await request(app)
            .put(`/api/ideas/${ideaId}`)
            .set("Cookie", cookie)
            .send({
                ...ideaData,
                title: "Updated Smart Campus App"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.idea.title).toBe("Updated Smart Campus App");
    });

    test("should delete an idea", async () => {
        const cookie = await registerAndLogin(userOne);

        const created = await request(app)
            .post("/api/ideas")
            .set("Cookie", cookie)
            .send(ideaData);

        const ideaId = created.body.idea._id;

        const response = await request(app)
            .delete(`/api/ideas/${ideaId}`)
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);

        const idea = await Idea.findById(ideaId);

        expect(idea).toBeNull();
    });

    test("should prevent another user from updating an idea", async () => {
        const cookieOne = await registerAndLogin(userOne);

        const created = await request(app)
            .post("/api/ideas")
            .set("Cookie", cookieOne)
            .send(ideaData);

        const cookieTwo = await registerAndLogin(userTwo);

        const response = await request(app)
            .put(`/api/ideas/${created.body.idea._id}`)
            .set("Cookie", cookieTwo)
            .send({
                ...ideaData,
                title: "Unauthorized Update"
            });

        expect(response.statusCode).toBe(404);

        const idea = await Idea.findById(created.body.idea._id);

        expect(idea.title).toBe(ideaData.title);
    });

    test("should prevent another user from deleting an idea", async () => {
        const cookieOne = await registerAndLogin(userOne);

        const created = await request(app)
            .post("/api/ideas")
            .set("Cookie", cookieOne)
            .send(ideaData);

        const cookieTwo = await registerAndLogin(userTwo);

        const response = await request(app)
            .delete(`/api/ideas/${created.body.idea._id}`)
            .set("Cookie", cookieTwo);

        expect(response.statusCode).toBe(404);

        const idea = await Idea.findById(created.body.idea._id);

        expect(idea).not.toBeNull();
    });

});
