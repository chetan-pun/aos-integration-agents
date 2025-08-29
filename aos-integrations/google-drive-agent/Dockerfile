# Use a basic Node.js image
FROM node:20-alpine

# Install necessary packages, including Python and make
RUN apk update && apk add git redis make g++ python3

# Set the working directory
WORKDIR /app

RUN ls -al /app

# Copy package.json and install dependencies
COPY package*.json ./
RUN npm install --include=dev


# Install missing @types/node package
RUN npm install --save-dev @types/node

# Copy the application code
COPY . ./

# Build the application
# RUN npm run build

# Expose the application port
EXPOSE 8001

# Start the application
CMD ["npm", "run", "dev"]
