FROM ghcr.io/puppeteer/puppeteer:latest

USER root
# Install dumb-init to handle process signals correctly
RUN apt-get update && apt-get install -y dumb-init

# Use dumb-init as entrypoint
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Set working directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
# Using --omit=dev to keep image size small
RUN npm ci --omit=dev

# Copy source code
COPY . .

# Environment variables
ENV NODE_ENV=production
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable

# Expose port
EXPOSE 3000

# Start command
CMD ["npm", "start"]
