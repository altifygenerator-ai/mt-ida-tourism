import Link from "next/link";

const footerGroups = [
  {
    title: "Crystal Guides",
    links: [
      { href: "/crystal-mining", label: "Crystal Mining Guide" },
      { href: "/best-crystal-mines-mount-ida", label: "Best Crystal Mines" },
      { href: "/best-crystal-mines-for-kids-mount-ida", label: "Crystal Mines for Kids" },
      { href: "/crystal-vista-recreation-area", label: "Crystal Vista" },
      { href: "/cabins-near-crystal-mines-mount-ida", label: "Cabins Near Crystal Mines" },
    ],
  },
  {
    title: "Lake Ouachita",
    links: [
      { href: "/lake-ouachita", label: "Lake Ouachita Guide" },
      { href: "/lake-ouachita-cabins", label: "Lake Ouachita Cabins" },
      { href: "/lake-ouachita-marinas-boat-rentals", label: "Marinas & Boat Rentals" },
      { href: "/brady-mountain-lake-ouachita", label: "Brady Mountain" },
      { href: "/hickory-nut-mountain-mount-ida", label: "Hickory Nut Mountain" },
    ],
  },
  {
    title: "Plan",
    links: [
      { href: "/things-to-do", label: "Things To Do" },
      { href: "/things-to-do-with-kids", label: "Things To Do With Kids" },
      { href: "/mount-ida-weekend-guide", label: "Weekend Guide" },
      { href: "/hot-springs-to-mount-ida-day-trip", label: "Hot Springs Day Trip" },
      { href: "/glenwood-to-mount-ida-day-trip", label: "Glenwood Day Trip" },
    ],
  },
  {
    title: "Food & Local",
    links: [
      { href: "/restaurants", label: "Restaurants" },
      { href: "/cabins", label: "Cabins & Places to Stay" },
      { href: "/shopping", label: "Shopping & Local Finds" },
      { href: "/services", label: "Local Services" },
      { href: "/local-business", label: "Local Businesses" },
    ],
  },
  {
    title: "Events & Business",
    links: [
      { href: "/events", label: "Events" },
      { href: "/this-weekend", label: "This Weekend" },
      { href: "/submit-event", label: "Submit an Event" },
      { href: "/contact", label: "Get Listed" },
      { href: "/contact", label: "Promote Your Business" },
    ],
  },
];

const sisterSites = [
  { href: "https://www.glenwoodarkansas.org", label: "Glenwood Arkansas" },
  { href: "https://www.amityarkansas.org", label: "Amity Arkansas" },
  { href: "https://www.hotspringsarkansas.org", label: "Hot Springs Arkansas" },
  { href: "https://www.murfreesboroarkansas.org", label: "Murfreesboro Arkansas" },
];

function FooterGroup({
  title,
  links,
}: {
  title: string;
  links: {
    href: string;
    label: string;
  }[];
}) {
  return (
    <div className="footer-group">
      <h4>{title}</h4>

      <div className="footer-link-list">
        {links.map((link) => (
          <Link key={`${title}-${link.href}-${link.label}`} href={link.href}>
            {link.label}
          </Link>
        ))}
        {title === "Food & Local" && (
          <a href="https://natural-state-illustrated.printify.me/" data-shop-placement="footer" target="_blank" rel="noopener noreferrer">Shop Arkansas</a>
        )}
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-row">
          <div>
            <h3>Mount Ida Arkansas</h3>
            <p>
              A local guide to crystal mines, Lake Ouachita, cabins, restaurants,
              weekend trips, scenic stops, and small businesses around Mount Ida,
              Arkansas.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm">
              <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/25 text-xs font-black text-white">f</span>
              <a href="https://www.facebook.com/profile.php?id=61589335273364" target="_blank" rel="noopener noreferrer"
                className="font-semibold text-white/80 underline-offset-4 transition hover:text-white hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Follow Natural State on Facebook
              </a>
            </div>
          </div>

          <div className="footer-brand-actions">
            <Link href="/mount-ida-weekend-guide" className="footer-button footer-button-light">
              Plan a Weekend
            </Link>

            <Link href="/contact" className="footer-button footer-button-outline">
              Get Listed
            </Link>
          </div>
        </div>

        <div className="footer-link-grid">
          {footerGroups.map((group) => (
            <FooterGroup key={group.title} title={group.title} links={group.links} />
          ))}
        </div>

        <div className="footer-sister-row">
          <span>Nearby Arkansas guides</span>

          <div>
            {sisterSites.map((site) => (
              <a key={site.href} href={site.href} target="_blank" rel="noopener noreferrer">
                {site.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} Mount Ida Arkansas. Built as a local
          tourism and business guide.
        </p>

        <p>
          Part of the{" "}
          <a
            href="https://naturalstatetourismproject.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Natural State Tourism Project
          </a>
        </p>

        <p>
          Website by{" "}
          <a
            href="https://www.hometownwebservicesar.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Hometown Web Services
          </a>
        </p>
      </div>
    </footer>
  );
}
