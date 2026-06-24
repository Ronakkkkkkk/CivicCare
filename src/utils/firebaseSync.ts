import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  arrayUnion, 
  arrayRemove, 
  increment, 
  onSnapshot 
} from "../firebase";
import { Issue, Comment, LeaderboardEntry } from "../types";

// Default issues to seed when Firestore is empty
const defaultIssues = (now: Date): Issue[] => [
  {
    id: "issue_1",
    title: "Active Water Main Leakage",
    description: "Water is actively bubbling up through the pavement cracks right near the sidewalk. It is creating a large stream running down the gutter and turning the dirt next to the path into deep, slippery mud. This is wasting clean water and could undermine the asphalt.",
    category: "Water & Sanitation",
    severity: "high",
    status: "dispatched",
    lat: 32,
    lng: 45,
    reportedBy: "Sarah Jenkins",
    reportedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    upvotes: 24,
    volunteers: ["Sarah Jenkins", "Robert Chen"],
    resolutionCrew: "Municipal Water Emergency Team (Ref: #W-8893)",
    comments: [
      {
        id: "c1",
        author: "Robert Chen",
        text: "I walked past this morning, the flow has increased. Good thing it's reported.",
        timestamp: new Date(now.getTime() - 18 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "c2",
        author: "Water Dept Support",
        text: "Dispatch order sent. Crew is scheduled to arrive at 10 AM tomorrow to isolate the pipe segment.",
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString()
      }
    ],
    history: [
      {
        status: "reported",
        timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        description: "Issue submitted with photos and automated location tagging."
      },
      {
        status: "verified",
        timestamp: new Date(now.getTime() - 22 * 60 * 60 * 1000).toISOString(),
        description: "Community verification threshold met (10+ verifications reached)."
      },
      {
        status: "dispatched",
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        description: "Assigned to Water Emergency Team. Repair scheduled."
      }
    ],
    aiAnalysis: {
      confidence: 96,
      category: "Water & Sanitation",
      severity: "high",
      estimatedCost: "$1,200 - $1,800",
      impactMetrics: "Saves approximately 3,500 gallons of treated drinking water daily and prevents road bed erosion.",
      recommendedAction: "Requires urgent municipal routing. Residents should avoid parking directly over the bubbling pavement area.",
      categoryExplanation: "Direct municipal water distribution grid rupture impacting public roadway integrity and resource conservation.",
      priorityScore: 82
    }
  },
  {
    id: "issue_2",
    title: "Massive Deep Crater Pothole",
    description: "A very deep and sharp pothole has opened up right in the middle of the westbound lane of Oak Street. It's about 8 inches deep and is forcing cars to swerve dangerously into the opposing lane to avoid blowing out their tires.",
    category: "Roads & Sidewalks",
    severity: "critical",
    status: "verified",
    lat: 58,
    lng: 28,
    reportedBy: "Marcus Vance",
    reportedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    upvotes: 38,
    volunteers: [],
    comments: [
      {
        id: "c3",
        author: "Elena Rostova",
        text: "My car hit this last night, absolutely horrible bang! It is a miracle my tire didn't pop.",
        timestamp: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString()
      }
    ],
    history: [
      {
        status: "reported",
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        description: "Report created on-site."
      },
      {
        status: "verified",
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        description: "Verified by 38 local residents. Priority flagged as CRITICAL due to collision hazard."
      }
    ],
    aiAnalysis: {
      confidence: 98,
      category: "Roads & Sidewalks",
      severity: "critical",
      estimatedCost: "$450 - $600",
      impactMetrics: "Mitigates immediate tire puncture risk and secondary head-on vehicle collision hazard.",
      recommendedAction: "Deploy high-priority cold-mix asphalt patch within 24 hours. Place safety cone temporarily.",
      categoryExplanation: "Significant public asphalt structural defect posing an immediate threat of severe property damage and vehicle accidents.",
      priorityScore: 95
    }
  },
  {
    id: "issue_3",
    title: "Broken Streetlight Grid - Dark Alley",
    description: "The entire set of 3 consecutive streetlights along the Pine Wood Alley are completely dark. This section is heavily used by students walking back from the community college. It is pitch dark at night and feels extremely unsafe.",
    category: "Power & Lighting",
    severity: "medium",
    status: "reported",
    lat: 42,
    lng: 78,
    reportedBy: "Chloe Henderson",
    reportedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
    upvotes: 8,
    volunteers: ["Chloe Henderson", "David K."],
    comments: [],
    history: [
      {
        status: "reported",
        timestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
        description: "Streetlight outage reported."
      }
    ],
    aiAnalysis: {
      confidence: 89,
      category: "Power & Lighting",
      severity: "medium",
      estimatedCost: "$150 - $300",
      impactMetrics: "Restores safety lighting for ~80 nightly pedestrians and reduces opportunist local vandalism risks.",
      recommendedAction: "Report grid controller bulb failures or circuit breakers to Electric Utility. Coordinate citizen walk groups in the interim.",
      categoryExplanation: "Utility network lighting failure creating dense dark pockets in highly trafficked urban pedestrian zones.",
      priorityScore: 64
    }
  },
  {
    id: "issue_4",
    title: "Illegal Toxic Dumping on Forest Trail",
    description: "Someone has backed a truck up to the trailhead near the municipal woods and dumped several old television screens, five cans of half-open industrial paint, and a pile of old rotting tires. The paint is starting to leak into the soil near the creek.",
    category: "Trash & Environment",
    severity: "high",
    status: "verified",
    lat: 78,
    lng: 62,
    reportedBy: "Alan Forrester",
    reportedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: 19,
    volunteers: ["Alan Forrester", "Jenny G.", "Marcus Vance"],
    comments: [
      {
        id: "c4",
        author: "Jenny G.",
        text: "I have registered to help clean up the non-toxic parts, but we need municipal hazardous teams to handle the paint cans safely.",
        timestamp: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString()
      }
    ],
    history: [
      {
        status: "reported",
        timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Illegal dumping trail-side reported."
      },
      {
        status: "verified",
        timestamp: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString(),
        description: "Community verification completed. Volunteers flagged to support trail debris removal."
      }
    ],
    aiAnalysis: {
      confidence: 94,
      category: "Trash & Environment",
      severity: "high",
      estimatedCost: "$500 - $800",
      impactMetrics: "Prevents toxic lead and chemical contamination of the local watershed and restores public forest aesthetics.",
      recommendedAction: "Deploy Hazardous Spill response to containerize liquid paint. Organize volunteer community action for remaining dry trash.",
      categoryExplanation: "Hazardous chemical leakage and solid waste accumulation directly violating environmental regulations and threatening local water safety.",
      priorityScore: 78
    }
  },
  {
    id: "issue_5",
    title: "Broken Playground Slide",
    description: "The primary spiral slide at Sunny Meadows Kids Park has a severe crack right in the middle of the fiberglass. A child could easily catch their leg or clothing in this jagged crack, leading to injury. Needs immediate cordoning off.",
    category: "Public Space",
    severity: "medium",
    status: "resolved",
    lat: 18,
    lng: 65,
    reportedBy: "Mia Sterling",
    reportedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: 15,
    volunteers: ["Mia Sterling", "Sarah Jenkins"],
    resolutionCrew: "Parks & Recreation Carpentry and Safety Division",
    comments: [
      {
        id: "c5",
        author: "Parks Dept Admin",
        text: "Slide has been completely replaced with an upgraded high-durability polymer model. Inspection passed, barriers removed!",
        timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    history: [
      {
        status: "reported",
        timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Cracked slide reported near picnic area."
      },
      {
        status: "verified",
        timestamp: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Community upvotes triggered immediate Parks barricading warning."
      },
      {
        status: "dispatched",
        timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        description: "New slide ordered. Crew dispatched for site removal."
      },
      {
        status: "resolved",
        timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Replacement completed. Safety certificate signed and playground fully reopen!"
      }
    ],
    aiAnalysis: {
      confidence: 91,
      category: "Public Space",
      severity: "medium",
      estimatedCost: "$900 - $1,300",
      impactMetrics: "Eliminates high-risk injury liabilities for 200+ local neighborhood children utilizing the recreational slide monthly.",
      recommendedAction: "Cordon off slide entry point immediately. Order replacement module or weld fiberglass structure with sealant.",
      categoryExplanation: "Physical asset failure inside a municipal child playground space creating severe safety hazards and liability.",
      priorityScore: 70
    }
  }
];

const defaultUsers = (): LeaderboardEntry[] => [
  {
    userId: "user_1",
    name: "Sarah Jenkins",
    karmaPoints: 480,
    level: "Neighborhood Guardian",
    badges: ["First Responder", "Water Warden", "Eagle Eye", "Problem Solver"],
    reportsCount: 12,
    verificationsCount: 36
  },
  {
    userId: "user_2",
    name: "Marcus Vance",
    karmaPoints: 340,
    level: "Civic Champion",
    badges: ["Pothole Patrol", "Night Owl", "Problem Solver"],
    reportsCount: 8,
    verificationsCount: 22
  },
  {
    userId: "user_3",
    name: "Alan Forrester",
    karmaPoints: 290,
    level: "Green Advocate",
    badges: ["Eco-Warrior", "Active Citizen", "Problem Solver"],
    reportsCount: 6,
    verificationsCount: 19
  },
  {
    userId: "user_4",
    name: "Robert Chen",
    karmaPoints: 180,
    level: "Community Helper",
    badges: ["Active Citizen", "Problem Solver"],
    reportsCount: 3,
    verificationsCount: 15
  }
];

// Seed databases if they are empty
export async function seedDatabaseIfEmpty() {
  try {
    const issuesSnap = await getDocs(collection(db, "issues"));
    if (issuesSnap.empty) {
      console.log("Seeding default issues to Firestore...");
      const now = new Date();
      for (const issue of defaultIssues(now)) {
        await setDoc(doc(db, "issues", issue.id), {
          ...issue,
          upvotedBy: [] // Tracks who upvoted on client side to toggle upvote states across logins
        });
      }
    }

    const usersSnap = await getDocs(collection(db, "users"));
    // Since users count might just contain the logged in user, let's seed virtual profiles if less than 4 profiles exist
    if (usersSnap.size < 4) {
      console.log("Seeding default virtual leaders to Firestore...");
      for (const virtualUser of defaultUsers()) {
        const userDocRef = doc(db, "users", virtualUser.userId);
        const existing = await getDoc(userDocRef);
        if (!existing.exists()) {
          await setDoc(userDocRef, virtualUser);
        }
      }
    }
  } catch (err) {
    console.error("Firestore database seeding failed:", err);
  }
}

// Subscribe to active issues with real-time updates
export function subscribeIssues(callback: (issues: Issue[]) => void) {
  return onSnapshot(collection(db, "issues"), (snapshot) => {
    const issuesList: Issue[] = [];
    snapshot.forEach((doc) => {
      issuesList.push({
        id: doc.id,
        ...doc.data()
      } as Issue);
    });
    // Sort sorted by reportedAt descending
    issuesList.sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
    callback(issuesList);
  });
}

// Subscribe to Leaderboard profiles
export function subscribeLeaderboard(callback: (users: LeaderboardEntry[]) => void) {
  return onSnapshot(collection(db, "users"), (snapshot) => {
    const usersList: LeaderboardEntry[] = [];
    snapshot.forEach((doc) => {
      usersList.push({
        userId: doc.id,
        ...doc.data()
      } as LeaderboardEntry);
    });
    // Sort by karma points descending
    usersList.sort((a, b) => b.karmaPoints - a.karmaPoints);
    callback(usersList);
  });
}

// Fire a hazard report
export async function createIssueInFirestore(issueData: Omit<Issue, "id" | "upvotes" | "comments" | "history"> & { id: string }) {
  const newIssue: Issue & { upvotedBy: string[] } = {
    ...issueData,
    upvotes: 1,
    comments: [],
    history: [
      {
        status: "reported",
        timestamp: issueData.reportedAt,
        description: `Issue submitted by ${issueData.reportedBy}. AI evaluation completed.`
      }
    ],
    upvotedBy: [issueData.reportedBy] // Pre-upvoted by author
  };

  await setDoc(doc(db, "issues", newIssue.id), newIssue);
  return newIssue;
}

// Upvote/Verify Issue
export async function upvoteIssueInFirestore(issueId: string, userId: string, userName: string) {
  const issueRef = doc(db, "issues", issueId);
  const issueSnap = await getDoc(issueRef);
  if (!issueSnap.exists()) return;

  const issue = issueSnap.data() as Issue & { upvotedBy?: string[] };
  const upvotedBy = issue.upvotedBy || [];

  if (upvotedBy.includes(userId)) return; // Already upvoted

  const nextUpvotedBy = [...upvotedBy, userId];
  const nextUpvotes = (issue.upvotes || 0) + 1;
  
  let nextStatus = issue.status;
  const nextHistory = [...(issue.history || [])];

  // Upvoted status change threshold (>=5 upvotes)
  if (issue.status === "reported" && nextUpvotes >= 5) {
    nextStatus = "verified";
    nextHistory.push({
      status: "verified",
      timestamp: new Date().toISOString(),
      description: `Upvoted by ${nextUpvotes} neighbors. Marked as community-verified.`
    });
  }

  await updateDoc(issueRef, {
    upvotes: nextUpvotes,
    upvotedBy: nextUpvotedBy,
    status: nextStatus,
    history: nextHistory
  });
}

// Comment on issue
export async function commentIssueInFirestore(issueId: string, authorName: string, text: string) {
  const issueRef = doc(db, "issues", issueId);
  const comment: Comment = {
    id: "c_" + Math.random().toString(36).substring(2, 11),
    author: authorName,
    text,
    timestamp: new Date().toISOString()
  };

  await updateDoc(issueRef, {
    comments: arrayUnion(comment)
  });
}

// Volunteer toggle
export async function volunteerIssueInFirestore(issueId: string, userId: string, userName: string) {
  const issueRef = doc(db, "issues", issueId);
  const issueSnap = await getDoc(issueRef);
  if (!issueSnap.exists()) return false;

  const issue = issueSnap.data() as Issue;
  const volunteers = issue.volunteers || [];
  
  const isEnrolled = volunteers.includes(userName);
  const nextVolunteers = isEnrolled 
    ? volunteers.filter(v => v !== userName) 
    : [...volunteers, userName];

  await updateDoc(issueRef, {
    volunteers: nextVolunteers
  });

  return !isEnrolled; // Returns true if added, false if removed
}

// Dispatch status simulator state
export async function simulateStatusInFirestore(issueId: string) {
  const issueRef = doc(db, "issues", issueId);
  const issueSnap = await getDoc(issueRef);
  if (!issueSnap.exists()) return null;

  const issue = issueSnap.data() as Issue;
  let nextStatus = issue.status;
  const nextHistory = [...(issue.history || [])];
  const nextComments = [...(issue.comments || [])];
  let resolutionCrew = issue.resolutionCrew || null;

  const now = new Date().toISOString();

  if (issue.status === "reported") {
    nextStatus = "verified";
    nextHistory.push({
      status: "verified",
      timestamp: now,
      description: "Municipal supervisor reviewed. Issue verified for routing."
    });
  } else if (issue.status === "verified") {
    nextStatus = "dispatched";
    resolutionCrew = "Local District Response Unit (Ref: #L-" + Math.floor(Math.random() * 9000 + 1000) + ")";
    nextHistory.push({
      status: "dispatched",
      timestamp: now,
      description: `Dispatched crew: ${resolutionCrew}. Heavy equipment scheduled.`
    });
  } else if (issue.status === "dispatched") {
    nextStatus = "resolved";
    nextHistory.push({
      status: "resolved",
      timestamp: now,
      description: "Repair crew completed field fixes. Photo validation confirmed. Closed."
    });
    
    nextComments.push({
      id: "crew_resolve_comment",
      author: "District Crew Supervisor",
      text: "Work completed successfully. The site has been cleared, swept, and fully inspected for safety.",
      timestamp: now
    });
  }

  await updateDoc(issueRef, {
    status: nextStatus,
    history: nextHistory,
    comments: nextComments,
    resolutionCrew
  });

  return nextStatus;
}

// Reset Database by re-seeding default items
export async function resetDatabaseInFirestore() {
  const issuesSnap = await getDocs(collection(db, "issues"));
  for (const doc of issuesSnap.docs) {
    await setDoc(doc.ref, {}); // Delete or clean up
  }
  const now = new Date();
  for (const issue of defaultIssues(now)) {
    await setDoc(doc(db, "issues", issue.id), {
      ...issue,
      upvotedBy: []
    });
  }
}
