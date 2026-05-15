const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const password = "Password123!";

const amenities = [
  "Lift",
  "Power Backup",
  "Gym",
  "Swimming Pool",
  "Security",
  "Garden",
  "Club House",
  "Children's Play Area",
  "Reserved Parking",
  "Visitor Parking",
  "CCTV",
  "Intercom",
  "Vaastu Compliant",
  "Pet Friendly",
  "Rainwater Harvesting"
];

const photos = [
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80"
];

const sampleListings = [
  ["Skyline Residences 3 BHK with Sea Link Views", "Mumbai", "Bandra West", "APARTMENT", "SALE", 68500000, 3, 3, 1280, "MH-RERA-P51800034901", true],
  ["Ready-to-move Smart 2 BHK near Hinjewadi Phase 1", "Pune", "Hinjewadi", "APARTMENT", "SALE", 8900000, 2, 2, 760, "P52100048221", true],
  ["Luxury Villa with Private Garden in Whitefield", "Bengaluru", "Whitefield", "VILLA", "SALE", 32500000, 4, 4, 2450, "PRM/KA/RERA/1251/446/PR/210219/003940", true],
  ["Premium Office Suite at HITEC City", "Hyderabad", "HITEC City", "OFFICE", "RENT", 325000, null, 2, 3100, null, false],
  ["North-facing Plot in Yamuna Expressway Township", "Delhi NCR", "Greater Noida", "PLOT", "SALE", 7200000, null, null, 1800, "UPRERAPRJ308567", true],
  ["Elegant 3 BHK close to OMR Tech Parks", "Chennai", "Sholinganallur", "APARTMENT", "SALE", 14200000, 3, 3, 1185, "TN/29/Building/0421/2024", true],
  ["Serviced Studio for Rent near BKC", "Mumbai", "Kurla West", "APARTMENT", "RENT", 82000, 1, 1, 430, null, false],
  ["Retail Shop on FC Road High Street", "Pune", "Shivajinagar", "SHOP", "RENT", 185000, null, 1, 720, null, false],
  ["Lake-facing 4 BHK Duplex in Sarjapur Road", "Bengaluru", "Sarjapur Road", "APARTMENT", "SALE", 26800000, 4, 4, 2100, "PRM/KA/RERA/1251/308/PR/230523/005955", true],
  ["Gated Community Villa near Financial District", "Hyderabad", "Narsingi", "VILLA", "SALE", 41500000, 4, 5, 3150, "P02400006789", true],
  ["Affordable 2 BHK in Dwarka Expressway", "Delhi NCR", "Sector 109 Gurugram", "APARTMENT", "SALE", 9800000, 2, 2, 790, "RC/REP/HARERA/GGM/704/436/2023/48", true],
  ["East Coast Road Weekend Farmhouse", "Chennai", "ECR", "FARMHOUSE", "SALE", 19800000, 3, 3, 2850, null, false],
  ["Commercial Floor in Andheri East Business Park", "Mumbai", "Andheri East", "COMMERCIAL", "RENT", 470000, null, 4, 4200, null, false],
  ["New Launch 2 BHK near Kharadi IT Corridor", "Pune", "Kharadi", "APARTMENT", "SALE", 10400000, 2, 2, 840, "P52100051028", true],
  ["Plot in Devanahalli Investment Corridor", "Bengaluru", "Devanahalli", "PLOT", "SALE", 11200000, null, null, 2400, "PRM/KA/RERA/1250/303/PR/190923/006287", true],
  ["Premium 3 BHK near Gachibowli ORR", "Hyderabad", "Gachibowli", "APARTMENT", "SALE", 17600000, 3, 3, 1490, "P02400005212", true],
  ["Compact Office in Noida Sector 62", "Delhi NCR", "Noida Sector 62", "OFFICE", "SALE", 13400000, null, 2, 980, "UPRERAPRJ623511", true],
  ["Fully Furnished 2 BHK near Adyar Riverfront", "Chennai", "Adyar", "APARTMENT", "RENT", 68000, 2, 2, 920, null, false],
  ["Signature 5 BHK Penthouse in Lower Parel", "Mumbai", "Lower Parel", "APARTMENT", "SALE", 138000000, 5, 6, 4200, "P51900047521", true],
  ["Street-facing Shop near Jubilee Hills", "Hyderabad", "Jubilee Hills", "SHOP", "SALE", 21500000, null, 1, 640, null, false]
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.adminNote.deleteMany();
  await prisma.propertyView.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.propertyAmenity.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.propertyListing.deleteMany();
  await prisma.agentVerification.deleteMany();
  await prisma.agentProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  const [adminRole, agentRole, buyerRole] = await Promise.all([
    prisma.role.create({ data: { name: "ADMIN" } }),
    prisma.role.create({ data: { name: "AGENT" } }),
    prisma.role.create({ data: { name: "BUYER" } })
  ]);

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      name: "Ananya Mehta",
      email: "admin@sthirarealty.in",
      phone: "+91 98765 10001",
      passwordHash,
      roleId: adminRole.id
    }
  });

  const agentUsers = await Promise.all([
    prisma.user.create({
      data: {
        name: "Amit Deshmukh",
        email: "amit.agent@sthirarealty.in",
        phone: "+91 98765 20001",
        passwordHash,
        roleId: agentRole.id
      }
    }),
    prisma.user.create({
      data: {
        name: "Neha Iyer",
        email: "neha.agent@sthirarealty.in",
        phone: "+91 98765 20002",
        passwordHash,
        roleId: agentRole.id
      }
    }),
    prisma.user.create({
      data: {
        name: "Rakesh Kumar",
        email: "rakesh.pending@sthirarealty.in",
        phone: "+91 98765 20003",
        passwordHash,
        roleId: agentRole.id,
        status: "PENDING"
      }
    })
  ]);

  const agentProfiles = await Promise.all([
    prisma.agentProfile.create({
      data: {
        userId: agentUsers[0].id,
        profilePhotoUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
        yearsExperience: 11,
        specialization: ["residential", "luxury", "commercial"],
        serviceAreas: ["Mumbai", "Pune", "Delhi NCR"],
        reraRegistrationNo: "A51800011230",
        reraCertificateUrl: "/uploads/demo-rera-amit.pdf",
        identityProofUrl: "/uploads/demo-id-amit.pdf",
        businessProofUrl: "/uploads/demo-business-amit.pdf",
        companyAffiliation: "Sthira Realty Mumbai Partner Desk",
        status: "APPROVED",
        verifiedAgent: true,
        companyApproved: true,
        verification: {
          create: {
            decision: "APPROVED",
            experienceChecked: true,
            reraChecked: true,
            documentChecked: true,
            identityChecked: true,
            companyFitChecked: true,
            reviewedById: admin.id,
            reviewedAt: new Date(),
            notes: "RERA record and business proof checked."
          }
        }
      }
    }),
    prisma.agentProfile.create({
      data: {
        userId: agentUsers[1].id,
        profilePhotoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        yearsExperience: 8,
        specialization: ["residential", "rental", "plots"],
        serviceAreas: ["Bengaluru", "Hyderabad", "Chennai"],
        reraRegistrationNo: "PRM/KA/RERA/A/1251/308/AG/190722/002101",
        reraCertificateUrl: "/uploads/demo-rera-neha.pdf",
        identityProofUrl: "/uploads/demo-id-neha.pdf",
        businessProofUrl: "/uploads/demo-business-neha.pdf",
        companyAffiliation: "Sthira Realty South Region",
        status: "APPROVED",
        verifiedAgent: true,
        companyApproved: true,
        verification: {
          create: {
            decision: "APPROVED",
            experienceChecked: true,
            reraChecked: true,
            documentChecked: true,
            identityChecked: true,
            companyFitChecked: true,
            reviewedById: admin.id,
            reviewedAt: new Date(),
            notes: "Specializes in verified residential inventory."
          }
        }
      }
    }),
    prisma.agentProfile.create({
      data: {
        userId: agentUsers[2].id,
        yearsExperience: 3,
        specialization: ["rental", "shops"],
        serviceAreas: ["Delhi NCR", "Pune"],
        reraRegistrationNo: "PENDING-RERA-REVIEW",
        reraCertificateUrl: "/uploads/demo-rera-rakesh.pdf",
        identityProofUrl: "/uploads/demo-id-rakesh.pdf",
        companyAffiliation: "Requested Gurgaon desk onboarding",
        status: "PENDING",
        verification: {
          create: {
            decision: "PENDING",
            notes: "Awaiting document clarity and service area review."
          }
        }
      }
    })
  ]);

  const buyers = await Promise.all(
    [
      ["Rahul Shah", "rahul.buyer@example.com", "+91 98765 30001"],
      ["Priya Nair", "priya.buyer@example.com", "+91 98765 30002"],
      ["Kabir Malhotra", "kabir.buyer@example.com", "+91 98765 30003"],
      ["Sneha Reddy", "sneha.buyer@example.com", "+91 98765 30004"],
      ["Arjun Rao", "arjun.buyer@example.com", "+91 98765 30005"]
    ].map(([name, email, phone]) =>
      prisma.user.create({
        data: { name, email, phone, passwordHash, roleId: buyerRole.id }
      })
    )
  );

  const amenityRecords = {};
  for (const amenity of amenities) {
    amenityRecords[amenity] = await prisma.amenity.create({
      data: { name: amenity, icon: amenity.toLowerCase().replace(/[^a-z]+/g, "-") }
    });
  }

  const listings = [];
  for (let index = 0; index < sampleListings.length; index++) {
    const [title, city, locality, propertyType, intent, price, bedrooms, bathrooms, area, reraProjectNo, reraProvided] =
      sampleListings[index];
    const agent = index % 2 === 0 ? agentProfiles[0] : agentProfiles[1];
    const status = index < 16 ? "APPROVED" : index < 18 ? "PENDING_REVIEW" : "DRAFT";
    const listing = await prisma.propertyListing.create({
      data: {
        agentId: agent.id,
        title,
        slug: `${slugify(title)}-${index + 1}`,
        description:
          "A carefully curated property from Sthira Realty with transparent documentation, practical site access, and verified agent support. Buyers are advised to independently verify project and agent RERA details before transaction.",
        price,
        address: `${locality}, ${city}`,
        city,
        locality,
        latitude: 12.9 + index * 0.03,
        longitude: 77.5 + index * 0.02,
        propertyType,
        intent,
        bedrooms,
        bathrooms,
        balconies: bedrooms ? Math.max(1, Math.min(3, bedrooms - 1)) : null,
        parking: bedrooms ? 1 : 2,
        furnishing: index % 3 === 0 ? "FULLY_FURNISHED" : index % 3 === 1 ? "SEMI_FURNISHED" : "UNFURNISHED",
        floorNumber: bedrooms ? (index % 20) + 1 : null,
        totalFloors: bedrooms ? 24 + (index % 8) : null,
        carpetAreaSqFt: bedrooms ? area : null,
        builtUpAreaSqFt: area + 180,
        plotAreaSqFt: propertyType === "PLOT" || propertyType === "FARMHOUSE" ? area : null,
        possessionStatus: index % 4 === 0 ? "UNDER_CONSTRUCTION" : index % 5 === 0 ? "NEW_LAUNCH" : "READY_TO_MOVE",
        constructionStatus: index % 4 === 0 ? "UNDER_CONSTRUCTION" : "COMPLETED",
        ownershipType: index % 5 === 0 ? "LEASEHOLD" : "FREEHOLD",
        reraProjectNo: reraProvided ? reraProjectNo : null,
        contactName: agent === agentProfiles[0] ? "Amit Deshmukh" : "Neha Iyer",
        contactPhone: agent === agentProfiles[0] ? "+91 98765 20001" : "+91 98765 20002",
        contactEmail: agent === agentProfiles[0] ? "amit.agent@sthirarealty.in" : "neha.agent@sthirarealty.in",
        preferredContact: index % 2 === 0 ? "Phone" : "WhatsApp",
        status,
        featured: index < 6,
        verified: status === "APPROVED" && index % 2 === 0,
        approvedAt: status === "APPROVED" ? new Date() : null,
        publishedAt: status === "APPROVED" ? new Date() : null,
        images: {
          create: [0, 1, 2].map((offset) => ({
            url: photos[(index + offset) % photos.length],
            alt: `${title} property image ${offset + 1}`,
            sortOrder: offset
          }))
        }
      }
    });

    const selectedAmenities = amenities.filter((_, amenityIndex) => (amenityIndex + index) % 3 === 0).slice(0, 6);
    for (const amenity of selectedAmenities) {
      await prisma.propertyAmenity.create({
        data: { listingId: listing.id, amenityId: amenityRecords[amenity].id }
      });
    }
    listings.push(listing);
  }

  await Promise.all([
    prisma.favorite.create({ data: { userId: buyers[0].id, listingId: listings[0].id } }),
    prisma.favorite.create({ data: { userId: buyers[0].id, listingId: listings[2].id } }),
    prisma.favorite.create({ data: { userId: buyers[1].id, listingId: listings[5].id } }),
    prisma.savedSearch.create({
      data: {
        userId: buyers[0].id,
        name: "Mumbai verified 3 BHK",
        filters: { city: "Mumbai", bedrooms: 3, verifiedOnly: true, maxPrice: 80000000 },
        alertsOn: true
      }
    }),
    prisma.savedSearch.create({
      data: {
        userId: buyers[1].id,
        name: "Bengaluru villas",
        filters: { city: "Bengaluru", propertyType: "VILLA", intent: "SALE" },
        alertsOn: true
      }
    })
  ]);

  await Promise.all([
    prisma.inquiry.create({
      data: {
        listingId: listings[0].id,
        buyerId: buyers[0].id,
        agentId: agentProfiles[0].id,
        type: "VISIT",
        message: "I would like to schedule a weekend site visit and understand society charges.",
        phone: "+91 98765 30001",
        preferredDate: new Date(Date.now() + 86400000 * 3)
      }
    }),
    prisma.inquiry.create({
      data: {
        listingId: listings[2].id,
        buyerId: buyers[2].id,
        agentId: agentProfiles[0].id,
        type: "CALLBACK",
        message: "Please call back with bank loan options and possession timeline.",
        phone: "+91 98765 30003"
      }
    }),
    prisma.inquiry.create({
      data: {
        listingId: listings[5].id,
        buyerId: buyers[1].id,
        agentId: agentProfiles[1].id,
        type: "MESSAGE",
        message: "Is this property available for immediate registration?",
        phone: "+91 98765 30002"
      }
    })
  ]);

  for (const listing of listings.slice(0, 12)) {
    for (let count = 0; count < 5 + listings.indexOf(listing); count++) {
      await prisma.propertyView.create({
        data: { listingId: listing.id, userId: buyers[count % buyers.length].id, ipHash: `demo-${count}` }
      });
    }
  }

  await Promise.all([
    prisma.adminNote.create({
      data: {
        adminId: admin.id,
        agentId: agentProfiles[2].id,
        note: "Ask for clearer RERA certificate scan before approval."
      }
    }),
    prisma.adminNote.create({
      data: {
        adminId: admin.id,
        listingId: listings[16].id,
        note: "Pending verification of office floor ownership and tax receipt."
      }
    }),
    prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "AGENT_APPROVED",
        entity: "AgentProfile",
        entityId: agentProfiles[0].id,
        metadata: { reraChecked: true, companyApproved: true }
      }
    }),
    prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "LISTING_VERIFIED",
        entity: "PropertyListing",
        entityId: listings[0].id,
        listingId: listings[0].id,
        metadata: { reraProvided: true, featured: true }
      }
    })
  ]);

  console.log("Seeded Sthira Realty demo data.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
