
import { firestore } from "../config/firebase.js";

async function checkFirebaseConnection(): Promise<void> {
  try {
    const collections = await firestore.listCollections();

    console.log("Firebase connection successful!");
    console.log("Project:", process.env.FIREBASE_PROJECT_ID);
    console.log(`Root collections found: ${collections.length}`);
  } catch (error) {
    console.error("Firebase connection failed:", error);
    process.exitCode = 1;
  }
}

void checkFirebaseConnection();
