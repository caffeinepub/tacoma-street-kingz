import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface ChatMessage {
    authorUsername: string;
    text: string;
    author: Principal;
    timestamp: Time;
}
export interface RaceChallenge {
    id: bigint;
    status: ChallengeStatus;
    raceType: RaceType;
    winner?: string;
    timestamp: Time;
    challenger: string;
    opponent: string;
}
export interface UserProfile {
    bio: string;
    carModel: string;
    username: string;
    carMake: string;
    carMods: string;
    carYear: bigint;
    totalPoints: bigint;
    carPhoto?: ExternalBlob;
    battleLosses: bigint;
    battleWins: bigint;
    lastSeen: Time;
}
export interface SubscriptionInfoResult {
    trialStartNs: Time;
    accessUntilNs: Time;
    adminGranted: boolean;
    status: SubscriptionStatus;
}
export interface MeetupInfo {
    id: bigint;
    location: string;
    time_: Time;
    description: string;
    rsvpCount: bigint;
}
export interface ClubInfo {
    id: bigint;
    name: string;
    founderUsername: string;
    totalPoints: bigint;
    memberCount: bigint;
    isMember: boolean;
}
export interface ClubDetail {
    id: bigint;
    name: string;
    founderUsername: string;
    totalPoints: bigint;
    memberUsernames: Array<string>;
}
export enum ChallengeStatus {
    defaultWin = "defaultWin",
    pending = "pending",
    completed = "completed",
    accepted = "accepted"
}
export enum RaceType {
    drag = "drag",
    drift = "drift"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum SubscriptionStatus {
    trial = "trial",
    active = "active",
    grace = "grace",
    locked = "locked"
}
export interface backendInterface {
    acceptChallenge(challengeId: bigint): Promise<void>;
    addMessage(message: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkInMeetup(meetupId: bigint): Promise<void>;
    claimDefaultWin(challengeId: bigint): Promise<void>;
    completeMission(title: string, points: bigint): Promise<void>;
    createClub(name: string): Promise<bigint>;
    createMeetup(location: string, time: Time, description: string): Promise<bigint>;
    declareWinner(challengeId: bigint, winnerUsername: string): Promise<void>;
    findHider(hider: Principal): Promise<void>;
    getAllProfiles(): Promise<Array<UserProfile>>;
    getBattleRecord(user: Principal): Promise<{ wins: bigint; losses: bigint }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChatMessages(): Promise<Array<ChatMessage>>;
    getClubById(clubId: bigint): Promise<ClubDetail | null>;
    getClubs(): Promise<Array<ClubInfo>>;
    getCompletedMissions(): Promise<Array<string>>;
    getLeaderboard(): Promise<Array<UserProfile>>;
    getLocations(): Promise<Array<string>>;
    getMessages(): Promise<Array<string>>;
    getMyChallenges(): Promise<Array<RaceChallenge>>;
    getMyClub(): Promise<ClubInfo | null>;
    getMySubscriptionStatus(): Promise<SubscriptionStatus>;
    getSubscriptionInfo(): Promise<SubscriptionInfoResult | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    grantAccessByUsername(username: string): Promise<void>;
    revokeAccessByUsername(username: string): Promise<void>;
    initSubscription(): Promise<SubscriptionStatus>;
    isCallerAdmin(): Promise<boolean>;
    isOnline(user: Principal): Promise<boolean>;
    joinClub(clubId: bigint): Promise<void>;
    leaveClub(): Promise<void>;
    rsvpMeetup(meetupId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendChallenge(opponentUsername: string, raceType: RaceType): Promise<bigint>;
    sendChatMessage(text: string): Promise<void>;
    startHide(location: string, hint: string): Promise<void>;
    submitRaceTime(location: string, time: number): Promise<void>;
    adminGetMeetups(password: string): Promise<Array<MeetupInfo>>;
    adminDeleteMeetup(password: string, meetupId: bigint): Promise<boolean>;
    adminGrantAccess(password: string, username: string): Promise<boolean>;
    adminKickUser(password: string, username: string): Promise<boolean>;
    adminGetAllUsers(password: string): Promise<Array<UserProfile>>;
}
