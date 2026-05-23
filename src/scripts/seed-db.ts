import { db } from "../lib/firebase";
import { collection, doc, setDoc, getDocs, deleteDoc, serverTimestamp } from "firebase/firestore";
import { products, livePets } from "../data/mockData";
import { orders, categories, membershipPlans, offers, paymentGateways, deliveryCities, petEnquiries } from "../data/adminData";

/**
 * Script to seed Firestore with initial mock data.
 */
export async function seedDatabase() {
    console.log("Seeding database...");

    const seedCollection = async (colName: string, data: any[]) => {
        console.log(`Seeding ${colName}...`);
        for (const item of data) {
            const id = item.id?.toString() || Math.random().toString(36).substring(7);
            await setDoc(doc(db, colName, id), {
                ...item,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        }
        console.log(`${colName} seeded.`);
    };

    try {
        await seedCollection("products", products);
        await seedCollection("livePets", livePets);
        await seedCollection("categories", categories);
        await seedCollection("orders", orders);
        await seedCollection("membershipPlans", membershipPlans);
        await seedCollection("offers", offers);
        await seedCollection("paymentGateways", paymentGateways);
        await seedCollection("deliveryCities", deliveryCities);
        await seedCollection("petEnquiries", petEnquiries);

        // Seed Admin User (using a placeholder for hashing for now)
        // In a real app, you'd use Firebase Auth to manage this
        // But to satisfy the requirement:
        await setDoc(doc(db, "adminSettings", "auth"), {
            username: "petshopadmin",
            // This is "thepetadmin#123" hashed with SHA-256
            adminPasswordHash: "73de821deaf88b3acf39a4cac9cbeb908d5743fbd888d63fcbb579f9d2de250a",
            lastSeeded: serverTimestamp()
        });

        console.log("Database seeding complete!");
        return true;
    } catch (error) {
        console.error("Seeding failed:", error);
        throw error;
    }
}
