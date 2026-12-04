
import {
  applicationDefault,
  initializeApp,
  getApps,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

import { env } from "./env.js";

const projectId = env.FIREBASE_PROJECT_ID;

const existingApp = getApps().find(
  (app) => app.name === "[DEFAULT]"
);

if (
  existingApp &&
  existingApp.options.projectId !== projectId
) {
  throw new Error(
    `Firebase project mismatch. Expected ${projectId}, but found ${existingApp.options.projectId}`
  );
}

const firebaseApp =
  existingApp ??
  initializeApp({
    credential: applicationDefault(),
    projectId,
  });

export const firebaseAuth = getAuth(firebaseApp);

export const firestore = getFirestore(firebaseApp);

export const firebaseStorage = getStorage(firebaseApp);
