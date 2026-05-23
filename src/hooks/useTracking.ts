import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { db } from "@/lib/firebase";
import { doc, updateDoc, increment, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

export function useTracking() {
    const location = useLocation();

    useEffect(() => {
        const trackActivity = async () => {
            const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
            const statsRef = doc(db, "siteAnalytics", today);
            const visitorKey = `v_tracked_${today}`;
            const isNewVisitor = !localStorage.getItem(visitorKey);

            try {
                const docSnap = await getDoc(statsRef);

                if (!docSnap.exists()) {
                    // Initialize today's document
                    await setDoc(statsRef, {
                        date: today,
                        visitors: 1,
                        pageViews: 1,
                        deviceMobile: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 1 : 0,
                        deviceDesktop: !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 1 : 0,
                        updatedAt: serverTimestamp()
                    });
                } else {
                    // Increment stats
                    await updateDoc(statsRef, {
                        pageViews: increment(1),
                        visitors: isNewVisitor ? increment(1) : increment(0),
                        updatedAt: serverTimestamp()
                    });
                }

                // Track specific page hit (sub-collection or field?)
                // To keep it simple and cost-effective, we'll use a field with dot notation for top pages
                const cleanPath = location.pathname.replace(/\//g, '_') || 'home';
                const topPagesRef = doc(db, "siteAnalytics", `${today}_pages`);

                const pageSnap = await getDoc(topPagesRef);
                if (!pageSnap.exists()) {
                    await setDoc(topPagesRef, { [cleanPath]: 1, updatedAt: serverTimestamp() });
                } else {
                    await updateDoc(topPagesRef, { [cleanPath]: increment(1) });
                }

                if (isNewVisitor) {
                    localStorage.setItem(visitorKey, "true");
                }
            } catch (error) {
                console.error("Tracking failed:", error);
            }
        };

        trackActivity();
    }, [location.pathname]);
}
