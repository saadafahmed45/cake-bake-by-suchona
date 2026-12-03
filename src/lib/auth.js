import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seedData';
import User from '@/models/User';

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    })
  );
}

providers.push(
  CredentialsProvider({
    name: 'Email & Password',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        return null;
      }

      try {
        await connectDB();
        await ensureSeedData();

        const user = await User.findOne({
          email: credentials.email.toLowerCase().trim(),
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          image: user.image || '',
          role: user.role,
        };
      } catch (err) {
        // Fallback demo admin login when MongoDB is offline during initial UI preview
        if (
          credentials.email.toLowerCase().trim() === 'admin@cakeluv.com' &&
          credentials.password === 'admin123'
        ) {
          return {
            id: 'demo-admin',
            name: 'Sarah Jenkins (Demo Admin)',
            email: 'admin@cakeluv.com',
            image: '',
            role: 'admin',
          };
        }
        return null;
      }
    },
  })
);

export const authOptions = {
  providers,
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET || 'cakeluv-dev-secret',
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider && account.provider !== 'credentials') {
        try {
          await connectDB();
          const email = user.email?.toLowerCase().trim();
          if (email) {
            let dbUser = await User.findOne({ email });
            if (!dbUser) {
              dbUser = await User.create({
                name: user.name || 'CakeLuv Customer',
                email,
                image: user.image || '',
                role: 'customer',
                provider: account.provider,
              });
            } else if (!dbUser.image && user.image) {
              dbUser.image = user.image;
              await dbUser.save();
            }
            user.id = String(dbUser._id);
            user.role = dbUser.role;
          }
        } catch (err) {
          console.error('OAuth DB sync error:', err.message);
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || 'customer';
      }
      // Refresh role from DB if available so admin promotions take effect cleanly
      if (token.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: token.email.toLowerCase() }).select('role _id');
          if (dbUser) {
            token.id = String(dbUser._id);
            token.role = dbUser.role;
          }
        } catch {
          // ignore if offline
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role || 'customer';
      }
      return session;
    },
  },
};

export function getEnabledOAuthProviders() {
  return {
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
  };
}
