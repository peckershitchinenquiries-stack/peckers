import React from "react";
import CareersLandingPage from "./CareersLandingPage";
import CrewPage from "./CrewPage";
import RolesWithPeckers from "./RolesWithPeckers";
import OpenRoles from "./OpenRoles";
import JobApplicationForm from "./JobApplicationForm";
import { sanityFetch } from "../../sanity/lib/live";
import { buildPageMetadata } from "../lib/seo";

export async function generateMetadata({ searchParams }) {
    return buildPageMetadata({
        searchParams,
        title: "Peckers Careers | Join the Crew",
        description:
            "Join the Peckers crew in Hertfordshire. We're hiring an Area Manager, General Managers and Assistant Managers for our new shops. Apply today.",
        keywords: [
            "Peckers careers",
            "chicken restaurant jobs",
            "kitchen jobs Stevenage",
            "kitchen jobs Hitchin",
            "front of house jobs Hertfordshire",
            "Peckers crew",
            "restaurant manager jobs Hertfordshire",
            "general manager jobs Welwyn Garden City",
            "assistant manager jobs Hertford",
            "hospitality jobs UK",
            "restaurant careers",
        ],
        path: "/careers",
    });
}


export default async function CareersPage() {
    let careersData = null;

    try {
        const { data } = await sanityFetch({
            query: `*[_type == "crewPage"][0]{
            tagline,
            landingHeading1,
            landingHeading2,
            heading,
            description,
            crewMembers[] {
                label,
                image {
                    asset->{
                        _id,
                        url
                    }
                }
            },
            rolesTitle,
            perks[] {
                title,
                description
            },
            applyTitle,
            applySubtitle
        }`
        });
        careersData = data;
    } catch (error) {
        console.error("Sanity fetch failed on Careers page:", error);
    }

    return (
        <div id="main-content">
            <CareersLandingPage initialData={careersData} />
            {/* <RolesWithPeckers initialData={careersData} /> */}
            <OpenRoles />
            <div id="apply" className="scroll-mt-24">
                <JobApplicationForm
                    title={careersData?.applyTitle || "INTERESTED?"}
                    subtitle={careersData?.applySubtitle || "Let’s do this."}
                />
            </div>
        </div>
    );
}
