import { isSupabaseConfigured, supabase } from '../lib/supabase';

export const seedBlogs = async () => {
    const blogs = [
        {
            title: "The Ultimate Guide to Calgary's Best Communities (2025 Edition)",
            slug: "ultimate-guide-calgary-communities-2025",
            content: `Calgary is a city of distinct neighborhoods, each offering a unique lifestyle. Whether you're a young professional seeking the vibrancy of the inner city or a growing family looking for space and schools, finding the right community is just as important as finding the right house. In this guide, we break down top-rated communities based on commute, amenities, and investment potential.

### 1. The Inner-City Gem: Altadore
Altadore continues to be a top choice for those who want it all. Located near Marda Loop, it offers walkability to trendy cafes, boutique shops, and some of the city's best parks, including River Park and Sandy Beach.
**Why it's hot:** High land value retention and a mix of luxury infills and character homes.
**Best for:** Professionals and active families.

### 2. The Family Haven: Tuscany
Perched on the northwest edge of the city, Tuscany feels like a mountain retreat. With its own club house (The Tuscany Club), ravines, and extensive pathway system, it’s designed for community living. The C-Train station makes commuting to downtown reliable.
**Why it's hot:** Exceptional amenities and schools within walking distance.
**Best for:** Families and outdoor enthusiasts.

### 3. The Estate Standard: Cooper’s Crossing (Airdrie)
Consistently voted Airdrie’s best community, Cooper’s Crossing is a short drive north of Calgary but offers estate living at a better price point. The architecture is strictly controlled to maintain value, and the park systems are second to none.
**Why it's hot:** Luxury living for less than Calgary prices.
**Best for:** Move-up buyers and retirees.

### 4. The Lake Life: Mahogany
If you want resort-style living, Mahogany in the SE is the winner. It features Calgary’s largest freshwater lake, diverse housing options from condos to lakefront estates, and a vibrant village center.
**Why it's hot:** Unique lifestyle amenities that are hard to find elsewhere.
**Best for:** Anyone who loves water and active living.

### Buying Advice
When choosing a community, look beyond the show home. Drive the neighborhood at different times of day. Check the school designations. And most importantly, look at the 5-year and 10-year appreciation trends—something I help all my clients analyze before making an offer.`,
            schema_question: "What is the best community to live in Calgary?",
            schema_answer: "The 'best' community depends on your lifestyle, but top-rated top neighborhoods for 2025 include Altadore for inner-city living, Tuscany for families, and Mahogany for a lake-lifestyle. Cooper's Crossing in nearby Airdrie is also a top choice for estate homes.",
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
Despite higher interest rates, home ownership remains the primary vehicle for wealth generation in Canada.
**Pros:** Forced savings (equity), potential appreciation, control over your space.
**Cons:** Maintenance costs, property taxes, less flexibility.

### The Break-Even Point
For a typical starter home in Calgary (~$500k), assuming a 5% down payment and current rates, your monthly outlay is higher than renting a similar unit. However, when you factor in the principal paydown (savings), the net cost of ownership often converges with renting within 3-5 years.

If you plan to stay in Calgary for **5+ years**, buying is almost mathematically superior. If your timeline is shorter, renting might safer to avoid transaction costs.

### The "Hidden" Cost of Waiting
Many buyers wait for rates to drop. The risk? When rates drop, buyer demand floods the market, driving prices up. You might save on interest but pay significantly more for the house. Buying when the market is cooler allows you to negotiate price and terms, then refinance when rates eventually soften.`,
            schema_question: "Is it better to buy or rent in Calgary right now?",
            schema_answer: "If you plan to live in the home for 5+ years, buying is typically better for building net worth. While monthly ownership costs might be higher initially, the principal paydown and potential appreciation often outweigh the sunk cost of rising rents.",
            published: true,
            created_at: new Date(Date.now() - 86400000).toISOString(), // Yesterday
            updated_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
            title: "3 Hidden Gems: Undervalued Neighborhoods to Watch",
            slug: "calgary-hidden-gems-undervalued-neighborhoods",
            content: `Smart investors and savvy homebuyers are always looking for the "next big thing." These are neighborhoods where price-per-square-foot is lower than the city average, but fundamentals suggest an upswing is coming.

### 1. Bowness
Once considered rough around the edges, Bowness is experiencing a massive revitalization. With its proximity to the Bow River, Bowness Park, and easy access to the mountains and downtown, the land value is undeniable.
**The Play:** Look for 50ft lots with older bungalows for renovation or redevelopment potential.

### 2. Highland Park
Located just north of the inner city, Highland Park offers excellent transit access and is seeing a wave of new infill development. It is significantly more affordable than neighboring Mount Pleasant but offers a similar commute.
**The Play:** Townhomes and duplexes offer great entry-level value here.

### 3. Haysboro
In the south, Haysboro offers large lots, mature trees, and classic mid-century bungalows. With improvements to the C-Train line and shopping at Chinook Centre nearby, young families are flocking here to renovate these solid homes.
**The Play:** A solid 1960s bungalow with a separate entrance for a potential basement suite.

### Conclusion
Don't just chase the hot headlines. Look for neighborhoods with "good bones"—access to transit, parks, and schools—that haven't fully priced in their potential yet. These areas offer the best chance for outsized appreciation.`,
            schema_question: "What are some undervalued neighborhoods in Calgary?",
            schema_answer: "Bowness, Highland Park, and Haysboro are currently considered undervalued. They offer strong fundamentals like location and lot size but trade at a discount compared to their more established neighbors, making them prime candidates for future appreciation.",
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
