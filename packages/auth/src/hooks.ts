import { PutObjectCommand } from "@aws-sdk/client-s3";
import { createAuthMiddleware } from "better-auth/api";

import type { dbClient } from "@kan/db/client";
import * as memberRepo from "@kan/db/repository/member.repo";
import * as ttmMemberRepo from "@kan/db/repository/ttmMember.repo";
import * as userRepo from "@kan/db/repository/user.repo";
import * as workspaceRepo from "@kan/db/repository/workspace.repo";
import { subscriber } from "@kan/email";
import { createLogger } from "@kan/logger";
import { createS3Client } from "@kan/shared";
<<<<<<< HEAD
import { allowedDomainsFromEnv, isEmailAllowed } from "@kan/shared/ttm-access";
=======
import { captureServerEvent } from "@kan/shared/analytics";
import { env } from "@kan/shared/env";
>>>>>>> upstream/main

import { downloadImage } from "./utils";

const log = createLogger("auth");

type BetterAuthUser = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  emailVerified: boolean;
  name: string;
  image?: string | null | undefined;
  stripeCustomerId?: string | null | undefined;
} & Record<string, unknown>;

export function createDatabaseHooks(db: dbClient) {
  return {
    user: {
      create: {
        async before(user: BetterAuthUser, _context: unknown) {
          if (env("NEXT_PUBLIC_DISABLE_SIGN_UP")?.toLowerCase() === "true") {
            const pendingInvitation = await memberRepo.getByEmailAndStatus(
              db,
              user.email,
              "invited",
            );

            if (!pendingInvitation) {
              return Promise.resolve(false);
            }
          }
<<<<<<< HEAD
          // Enforce allowed domains (all sign-up methods) if configured
          if (!isEmailAllowed(user.email, allowedDomainsFromEnv())) {
            return Promise.resolve(false);
=======
          const allowed = process.env.BETTER_AUTH_ALLOWED_DOMAINS?.split(",")
            .map((d) => d.trim().toLowerCase())
            .filter(Boolean);
          if (allowed && allowed.length > 0) {
            const domain = user.email.split("@")[1]?.toLowerCase();
            if (!domain || !allowed.includes(domain)) {
              return Promise.resolve(false);
            }
>>>>>>> upstream/main
          }
          return Promise.resolve(true);
        },
        async after(user: BetterAuthUser, _context: unknown) {
<<<<<<< HEAD
          // TTM: people added to a workspace before they had an account
          // join it automatically, no invite link or email needed.
          try {
            const activated = await ttmMemberRepo.activatePendingForEmail(db, user.email, user.id);
            if (activated.length) {
              log.info({ userId: user.id, workspaces: activated.map((a) => a.workspaceId) }, "Activated pending memberships");
            }
          } catch (error) {
            log.error({ err: error }, "Error activating pending memberships");
          }
=======
          captureServerEvent(user.id, "user.signup");
>>>>>>> upstream/main

          let avatarKey = user.image;
          const storageDomain = process.env.NEXT_PUBLIC_STORAGE_DOMAIN;
          if (
            user.image &&
            storageDomain &&
            !user.image.includes(storageDomain)
          ) {
            try {
              const client = createS3Client();

              const allowedFileExtensions = ["jpg", "jpeg", "png", "webp"];

              const fileExtension =
                user.image.split(".").pop()?.split("?")[0] ?? "jpg";
              const key = `${user.id}/avatar.${!allowedFileExtensions.includes(fileExtension) ? "jpg" : fileExtension}`;

              const imageBuffer = await downloadImage(user.image);

              await client.send(
                new PutObjectCommand({
                  Bucket: env("NEXT_PUBLIC_AVATAR_BUCKET_NAME") ?? "",
                  Key: key,
                  Body: imageBuffer,
                  ContentType: `image/${!allowedFileExtensions.includes(fileExtension) ? "jpeg" : fileExtension}`,
                  ACL: "public-read",
                }),
              );

              avatarKey = key;

              await userRepo.update(db, user.id, {
                image: key,
              });
            } catch (error) {
              console.error(error);
            }
          }

          const [firstName, ...rest] = (user.name || "")
            .split(" ")
            .filter(Boolean);
          const lastName = rest.length ? rest.join(" ") : undefined;

          try {
            const avatarUrl = avatarKey
              ? `${env("NEXT_PUBLIC_STORAGE_URL")}/${env("NEXT_PUBLIC_AVATAR_BUCKET_NAME")}/${avatarKey}`
              : undefined;

            await subscriber?.subscribers.create({
              publicId: user.id,
              email: user.email,
              externalId: user.id,
              firstName,
              lastName,
              name: user.name,
              attributes: {
                avatarUrl,
                emailVerified: user.emailVerified,
                stripeCustomerId: user.stripeCustomerId,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
              },
            });
          } catch (error) {
            log.error({ err: error }, "Error creating subscriber");
          }

          try {
            log.info(
              { workflowId: "user-signup", userId: user.id, email: user.email },
              "Triggering user-signup workflow",
            );
            await subscriber?.workflows.trigger({
              key: "user-signup",
              subscriber: { publicId: user.id },
            });
            log.info(
              { workflowId: "user-signup", userId: user.id },
              "user-signup workflow triggered",
            );
          } catch (error) {
            log.error({ err: error }, "Error triggering user-signup workflow");
          }
        },
      },
      // TTM: an account can't be moved to an address outside the allowed domains.
      update: {
        async before(data: Partial<BetterAuthUser>, _context: unknown) {
          if (data.email !== undefined && !isEmailAllowed(data.email, allowedDomainsFromEnv())) {
            return Promise.resolve(false);
          }
          return Promise.resolve(true);
        },
      },
    },
    // TTM: sign-in is refused for any account outside the allowed domains,
    // so tightening BETTER_AUTH_ALLOWED_DOMAINS also locks out old accounts.
    session: {
      create: {
        async before(session: { userId: string } & Record<string, unknown>, _context: unknown) {
          const allowed = allowedDomainsFromEnv();
          if (allowed.length === 0) return Promise.resolve(true);
          const user = await userRepo.getById(db, session.userId);
          return Promise.resolve(isEmailAllowed(user?.email, allowed));
        },
      },
    },
  };
}

export function createMiddlewareHooks(db: dbClient) {
  return {
    after: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/magic-link/verify" &&
        (ctx.query?.callbackURL as string | undefined)?.includes("type=invite")
      ) {
        const userId = ctx.context.newSession?.session.userId;
        const callbackURL = ctx.query?.callbackURL as string | undefined;
        const memberPublicId = callbackURL?.split("memberPublicId=")[1];

        if (userId && memberPublicId) {
          const member = await memberRepo.getByPublicId(db, memberPublicId);

          if (member?.status === "invited" && !member.deletedAt) {
            const user = await userRepo.getById(db, userId);
            if (
              user?.email.trim().toLowerCase() !==
              member.email.trim().toLowerCase()
            )
              return;
            await memberRepo.withWorkspaceLock(
              db,
              member.workspaceId,
              async (connection) => {
                const pending = await memberRepo.getByPublicId(
                  connection,
                  memberPublicId,
                );
                if (pending?.status !== "invited" || pending.deletedAt) return;
                if (
                  await workspaceRepo.isUserInWorkspace(
                    connection,
                    userId,
                    pending.workspaceId,
                  )
                ) {
                  await memberRepo.softDelete(connection, {
                    memberId: pending.id,
                    deletedBy: userId,
                    deletedAt: new Date(),
                  });
                } else {
                  await memberRepo.acceptInvite(connection, {
                    memberId: pending.id,
                    userId,
                  });
                }
              },
            );
          }
        }
      }
    }),
  };
}
