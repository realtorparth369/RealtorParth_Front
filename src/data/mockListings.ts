import { Listing } from '../types';

export const MOCK_LISTINGS: Listing[] = [
    {
        id: '1',
        title: 'Modern Family Home in Windsong',
        price: 649900,
        status: 'active',
        community: 'Windsong',
        image_url: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 3,
            bathrooms: 2.5,
            sqft: 2100,
            year_built: 2019
        },
        description: "Stunning modern prairie-style home in the heart of Windsong. Features an open-concept main floor, quartz countertops, and a south-facing backyard. Steps from Chinook Winds Park.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: true,
        is_recommended: true,
        risk_notes: "Low Risk. Newer build (2019) means major systems are under warranty. Grading is positive. Minor wear on main floor flooring."
    },
    {
        id: '2',
        title: 'Estate Living in Cooper\'s Crossing',
        price: 925000,
        status: 'active',
        community: 'Cooper\'s Crossing',
        image_url: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 4,
            bathrooms: 3.5,
            sqft: 2850,
            year_built: 2015
        },
        description: "Luxurious estate home backing onto the pathway system. Gourmet kitchen, fully finished basement, and triple car garage. Voted Airdrie's best community.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: true,
        is_recommended: true,
        risk_notes: "Medium Risk. Higher price point for the area, but comparables support value. Roof inspection recommended due to 2015 hail events."
    },
    {
        id: '3',
        title: 'Starter Townhome in King\'s Heights',
        price: 415000,
        status: 'pending',
        community: 'King\'s Heights',
        image_url: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 2,
            bathrooms: 2.5,
            sqft: 1350,
            year_built: 2021
        },
        description: "Perfect efficient entry-level home. Double master suites, attached garage, and low condo fees. Walking distance to Save-On-Foods.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: false,
        is_recommended: false,
        risk_notes: "Low Risk. Condo board financials are healthy. 2021 build ensures modern code compliance."
    },
    {
        id: '4',
        title: 'Renovated Bungalow in Thorburn',
        price: 585000,
        status: 'sold',
        community: 'Thorburn',
        image_url: 'https://images.pexels.com/photos/206172/pexels-photo-206172.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 4,
            bathrooms: 3,
            sqft: 1400,
            year_built: 1995
        },
        description: "Classic charm meets modern updates. New windows, furnace, and kitchen. Huge mature lot with RV parking potential.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: true,
        is_recommended: true,
        risk_notes: "Medium Risk. Poly-B plumbing was replaced in 2020 (Verified). Foundation check typical for 1990s homes."
    },
    {
        id: '5',
        title: 'Canal Backing in Baysprings',
        price: 789900,
        status: 'active',
        community: 'Baysprings',
        image_url: 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 4,
            bathrooms: 3.5,
            sqft: 2600,
            year_built: 2018
        },
        description: "Waterfront living in Airdrie. Walkout basement, expansive deck, and stunning views of the canals. An active family's dream.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: true,
        is_recommended: true,
        risk_notes: "Low Risk. Water table concerns mitigated by sump pump system (inspected). Premium location holds value well."
    },
    {
        id: '6',
        title: 'Luxury Estate in Coopers Crossing',
        price: 1250000,
        status: 'active',
        community: 'Coopers Crossing',
        image_url: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 5,
            bathrooms: 4.5,
            sqft: 3200,
            year_built: 2022
        },
        description: "Opulent living in Airdrie's most prestigious community. Custom details throughout, spice kitchen, and a backyard oasis.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: true,
        is_recommended: true,
        risk_notes: "Medium Risk. High price point may mean longer time to sell in future. Build quality is exceptional (Verified)."
    },
    {
        id: '7',
        title: 'Investment Condo in Downtown Airdrie',
        price: 275000,
        status: 'active',
        community: 'Downtown',
        image_url: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        specs: {
            bedrooms: 2,
            bathrooms: 2,
            sqft: 850,
            year_built: 2014
        },
        description: "Turn-key investment opportunity. High walkability score, near all amenities. Currently tenanted with positive cashflow potential.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_featured: false,
        is_recommended: false,
        risk_notes: "Low Risk. Strong rental market demand. Condo fees are stable."
    }
];
