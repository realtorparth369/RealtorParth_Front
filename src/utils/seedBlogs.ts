import { isSupabaseConfigured, supabase } from '../lib/supabase';

export const seedBlogs = async () => {
    const blogs = [
        {
            title: "A Practical Guide to Calgary Communities (2025 Edition)",
            slug: "ultimate-guide-calgary-communities-2025",
            content: `Calgary is a city of distinct neighbourhoods, each offering a different lifestyle. Whether you're a young professional seeking the inner city or a growing family looking for space and schools, finding the right community is just as important as finding the right house. In this guide, we compare communities based on commute, amenities, and housing style.

### 1. The Inner-City Gem: Altadore
Altadore is often considered by buyers who want inner-city access. Located near Marda Loop, it offers walkability to cafes, shops, and parks including River Park and Sandy Beach.
**Why buyers look here:** A mix of infills and character homes.
**Often considered by:** Professionals and families who want shorter trips to central Calgary.

### 2. The Family Haven: Tuscany
Perched on the northwest edge of the city, Tuscany feels like a mountain retreat. With its own club house (The Tuscany Club), ravines, and extensive pathway system, it’s designed for community living. The C-Train station makes commuting to downtown reliable.
**Why buyers look here:** Amenities and schools within walking distance of many streets.
**Often considered by:** Families and people who use pathways and outdoor space.

### 3. The Estate Standard: Cooper’s Crossing (Airdrie)
Cooper’s Crossing is a short drive north of Calgary and is often compared by buyers looking at Airdrie detached homes. Confirm current listings, fees, and community details for the specific street.
**Why buyers look here:** Established southwest Airdrie streets with pathway access.
**Often considered by:** Move-up buyers comparing Airdrie and Calgary.

### 4. The Lake Life: Mahogany
Mahogany in southeast Calgary is often considered by buyers who want lake access. It includes housing options from condos to homes near the lake, plus a village centre.
**Why buyers look here:** Lake and pathway amenities.
**Often considered by:** Households who want water and outdoor recreation nearby.

### Buying Advice
When choosing a community, look beyond the show home. Drive the neighbourhood at different times of day. Check the school designations. And most importantly, look at the 5-year and 10-year appreciation trends—something I help all my clients analyze before making an offer.`,
            schema_question: "How should I compare communities in Calgary?",
            schema_answer: "The right community depends on commute, housing type, and monthly costs. Buyers often compare Altadore for inner-city access, Tuscany for northwest pathways, Mahogany for lake amenities, and Cooper's Crossing in Airdrie for a different price and commute pattern.",
            published: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            title: "Buying vs. Renting in Calgary: A Data-Driven Analysis",
            slug: "buying-vs-renting-calgary-analysis",
            content: `The age-old question: "Should I buy or rent?" In Calgary's shifting market, the answer isn't always straightforward. With interest rates hovering and rental prices climbing, let’s look at the math and the mindset behind this decision.

### The Rental Reality
Calgary's rental market has seen significant tightening. Vacancy rates are low, driving significant rent increases.
**Pros:** Flexibility, no maintenance costs, fixed monthly expense.
**Cons:** Zero equity build-up, rent increases, lack of stability.

### The Ownership Opportunity
Home ownership can build equity over time, but it also brings maintenance costs, property taxes, and less flexibility than renting.
**Pros:** Forced savings (equity), potential appreciation, control over your space.
**Cons:** Maintenance costs, property taxes, less flexibility.

### The Break-Even Point
For a typical starter home in Calgary (~$500k), assuming a 5% down payment and current rates, your monthly outlay is higher than renting a similar unit. However, when you factor in the principal paydown (savings), the net cost of ownership often converges with renting within 3-5 years.

If you plan to stay in Calgary for **5+ years**, buying is often worth modelling against renting. If your timeline is shorter, renting may reduce transaction-cost risk. Confirm the math for your situation with a licensed professional.

### The "Hidden" Cost of Waiting
Many buyers wait for rates to drop. The risk? When rates drop, buyer demand floods the market, driving prices up. You might save on interest but pay significantly more for the house. Buying when the market is cooler allows you to negotiate price and terms, then refinance when rates eventually soften.`,
            schema_question: "Is it better to buy or rent in Calgary right now?",
            schema_answer: "If you plan to live in the home for several years, compare ownership costs, principal paydown, and rent for your specific budget. Monthly ownership costs can be higher at first. Confirm the numbers with a licensed mortgage professional.",
            published: true,
            created_at: new Date(Date.now() - 86400000).toISOString(), // Yesterday
            updated_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
            title: "3 Calgary Neighbourhoods Buyers Often Compare",
            slug: "calgary-hidden-gems-undervalued-neighborhoods",
            content: `Buyers comparing Calgary neighbourhoods often look at price, lot size, transit, and renovation condition. These three areas come up often in those conversations. Confirm current listings and prices before you rely on any summary.

### 1. Bowness
Bowness sits near the Bow River and Bowness Park, with access toward the mountains and downtown. Compare condition, lot size, and flood or river considerations for the specific property.
**What to review:** Older bungalows, lot width, and renovation scope.

### 2. Highland Park
Highland Park is north of the inner city and is often compared for transit access and infill activity. Compare it with neighbouring Mount Pleasant using current listings rather than a general price claim.
**What to review:** Townhomes, duplexes, and commute times.

### 3. Haysboro
Haysboro in south Calgary is often compared for lot size, mature trees, and mid-century bungalows, with Chinook Centre and CTrain access nearby. Confirm suite permits and renovation scope for the specific home.
**What to review:** A 1960s bungalow, lot, and whether a basement suite is documented.

### Conclusion
Look at neighbourhoods for access to transit, parks, and schools, then compare current listings. Appreciation is not guaranteed.`,
            schema_question: "Which Calgary neighbourhoods do buyers often compare?",
            schema_answer: "Bowness, Highland Park, and Haysboro are often compared for location, lot size, and housing style. Confirm current prices and listing details before making a decision.",
            published: true,
            created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
            updated_at: new Date(Date.now() - 172800000).toISOString()
        }
    ];

    if (!isSupabaseConfigured) {
        console.warn('Skipping blog seed because Supabase is not configured.');
        return;
    }

    console.log('Seeding blogs...');

    for (const blog of blogs) {
        // Check if exists to avoid duplicates based on slug
        const { data: existing } = await supabase
            .from('blogs')
            .select('id')
            .eq('slug', blog.slug)
            .maybeSingle();

        if (!existing) {
            const { error } = await supabase.from('blogs').insert(blog);
            if (error) {
                console.error(`Error inserting ${blog.slug}:`, error);
            } else {
                console.log(`Inserted ${blog.slug}`);
            }
        } else {
            console.log(`Skipped ${blog.slug} (already exists)`);
        }
    }

    alert('Blogs have been seeded successfully! Refresh the blog page to see them.');
};
