# Stage 1 - Notification System Design

This document outlines a simple notification system. It explains the main user actions, the API endpoints, and how notifications can be delivered in real time.

## Core Actions

A notification system should let users:

1. Create a notification
2. Fetch all notifications
3. Fetch a notification by ID
4. Mark a notification as read
5. Mark all notifications as read
6. Delete a notification
7. Get the number of unread notifications
8. Receive notifications in real time

## API Design

### Create Notification

```http
POST /api/v1/notifications
```

Headers:

```text
Content-Type: application/json
Authorization: Bearer <token>
```

Request:

```json
{
  "userId": "12345",
  "type": "Placement",
  "title": "Placement Drive",
  "message": "Microsoft hiring for SDE roles",
  "priority": "high"
}
```

Response:

```json
{
  "success": true,
  "notificationId": "n123"
}
```

### Get All Notifications

```http
GET /api/v1/notifications?page=1&limit=10
```

Response:

```json
{
  "notifications": [
    {
      "id": "n123",
      "type": "Placement",
      "title": "Placement Drive",
      "message": "Microsoft hiring for SDE roles",
      "isRead": false,
      "createdAt": "2026-06-25T12:00:00Z"
    }
  ]
}
```

### Get Notification By ID

```http
GET /api/v1/notifications/{id}
```

### Mark Notification As Read

```http
PATCH /api/v1/notifications/{id}/read
```

Response:

```json
{
  "success": true
}
```

### Mark All Notifications As Read

```http
PATCH /api/v1/notifications/read-all
```

Response:

```json
{
  "success": true,
  "updatedCount": 15
}
```

### Delete Notification

```http
DELETE /api/v1/notifications/{id}
```

Response:

```json
{
  "success": true
}
```

### Get Unread Count

```http
GET /api/v1/notifications/unread-count
```

Response:

```json
{
  "count": 12
}
```

## Real-Time Notification Mechanism

Client:

```js
const socket = io("ws://localhost:5000");

socket.on("notification", (data) => {
  console.log(data);
});
```

Server:

```js
io.to(userId).emit("notification", notification);
```

## Notification JSON Schema

```json
{
  "id": "uuid",
  "userId": "string",
  "type": "Placement | Result | Event",
  "title": "string",
  "message": "string",
  "priority": "low | medium | high",
  "isRead": false,
  "createdAt": "timestamp"
}
```

---

# Stage 2 - Database Design and Storage Strategy

## Database Choice

For the notification system, I chose **MySQL** as the primary database.

### Reasons for choosing MySQL

* ACID compliance ensures reliable notification delivery.
* Efficient indexing and query optimization.
* Supports millions of records with proper indexing.
* Supports partitioning and replication.
* Easy integration with Node.js applications.
* Widely used in production systems.

## Database Schema

### Users Table

```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Notifications Table

```sql
CREATE TABLE notifications (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    type ENUM('Placement','Result','Event') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority ENUM('low','medium','high') DEFAULT 'medium',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Indexing Strategy

```sql
CREATE INDEX idx_user_notifications
ON notifications(user_id);

CREATE INDEX idx_user_read
ON notifications(user_id, is_read);

CREATE INDEX idx_user_read_created
ON notifications(user_id, is_read, created_at);
```

## API Queries

### Create Notification

```sql
INSERT INTO notifications
(id,user_id,type,title,message,priority)
VALUES
(UUID(), ?, ?, ?, ?, ?);
```

### Get Notifications

```sql
SELECT *
FROM notifications
WHERE user_id = ?
ORDER BY created_at DESC
LIMIT 10 OFFSET 0;
```

### Get Unread Notifications

```sql
SELECT *
FROM notifications
WHERE user_id = ?
AND is_read = FALSE
ORDER BY created_at DESC;
```

### Mark Notification As Read

```sql
UPDATE notifications
SET is_read = TRUE
WHERE id = ?;
```

### Mark All Notifications As Read

```sql
UPDATE notifications
SET is_read = TRUE
WHERE user_id = ?
AND is_read = FALSE;
```

### Delete Notification

```sql
DELETE FROM notifications
WHERE id = ?;
```

### Get Unread Count

```sql
SELECT COUNT(*)
FROM notifications
WHERE user_id = ?
AND is_read = FALSE;
```

## Scaling Challenges

1. Slow queries due to large tables.
2. Increased database storage requirements.
3. Higher database load from frequent reads.
4. Slow sorting and pagination.

## Scaling Solutions

### Composite Indexing

```sql
(user_id, is_read, created_at)
```

### Pagination

```sql
LIMIT 20 OFFSET 0
```

### Database Partitioning

* notifications_2026_01
* notifications_2026_02
* notifications_2026_03

### Redis Caching

```text
notifications:<userId>
unread_count:<userId>
```

### Read Replicas

```text
Primary Database
        |
   ----------------
   |              |
Replica 1     Replica 2
```

## Final Architecture

```text
React Frontend
        |
     Node.js API
        |
      Redis
        |
      MySQL
        |
   Read Replicas
```

---

# Stage 3 - Query Optimization and Performance Analysis

## Problem Statement

The following query is used to fetch unread notifications for a user:

```sql
SELECT *
FROM notifications
WHERE user_id = ?
AND is_read = FALSE
ORDER BY created_at DESC;
```

As the number of notifications grows to millions of records, this query can become slow.

## Why is this query slow?

Without indexes, MySQL performs a full table scan.

Example:

* 50,000 users
* 5,000,000 notifications

Time Complexity:

```text
O(N)
```

## Solution 1 - Add Composite Index

```sql
CREATE INDEX idx_user_read_created
ON notifications(user_id, is_read, created_at);
```

## Performance Improvement

Before indexing:

```text
Full Table Scan
Time Complexity: O(N)
```

After indexing:

```text
Index Lookup
Time Complexity: O(log N)
```

## Optimized Query

```sql
SELECT *
FROM notifications
WHERE user_id = ?
AND is_read = FALSE
ORDER BY created_at DESC;
```

## Pagination

```sql
SELECT *
FROM notifications
WHERE user_id = ?
ORDER BY created_at DESC
LIMIT 20 OFFSET 0;
```

Benefits:

* Faster response time
* Lower memory usage
* Better user experience

## Finding Students Who Received Placement Notifications

```sql
SELECT DISTINCT user_id
FROM notifications
WHERE type = 'Placement'
AND created_at >= NOW() - INTERVAL 7 DAY;
```

## Optimization for Placement Query

```sql
CREATE INDEX idx_type_created
ON notifications(type, created_at);
```

## Additional Optimizations

### Redis Cache

```text
unread_count:<userId>
notifications:<userId>
```

### Partitioning

```text
notifications_2026_01
notifications_2026_02
notifications_2026_03
```

### Read Replicas

```text
Application
      |
-----------------
|               |
Replica 1   Replica 2
```

## Final Recommendation

1. Composite Indexes
2. Pagination
3. Redis Cache
4. Table Partitioning
5. Read Replicas

---

# Stage 4 - System Scalability and Architecture Improvements

## Problem Statement

As the system grows to millions of notifications and thousands of concurrent users, several performance issues arise.

## Challenges

1. High database load
2. Slow notification loading
3. Expensive unread count queries
4. High traffic during placement season

## Proposed Architecture

```text
React Frontend
       |
   Node.js API
       |
 --------------------
 |                  |
Redis Cache      MySQL Database
                      |
               Read Replicas
```

## Solution 1 - Redis Cache

```text
notifications:<userId>
unread_count:<userId>
```

Benefits:

* Reduces database queries
* Improves response time
* Handles traffic spikes efficiently

## Cache Flow

```text
Request
   |
Check Redis
   |
Hit ---------> Return Data
   |
Miss
   |
Query MySQL
   |
Store in Redis
   |
Return Data
```

## Solution 2 - Pagination

```sql
SELECT *
FROM notifications
WHERE user_id = ?
ORDER BY created_at DESC
LIMIT 20 OFFSET 0;
```

## Solution 3 - Infinite Scrolling

```text
First 20 notifications
↓
Next 20 notifications
↓
Next 20 notifications
```

## Solution 4 - Database Partitioning

```text
notifications_2026_01
notifications_2026_02
notifications_2026_03
```

## Solution 5 - Read Replicas

```text
             Primary Database
                    |
         -------------------------
         |                       |
    Read Replica 1         Read Replica 2
```

## Solution 6 - Real-Time Notifications

Instead of polling:

```text
Client ----> Server ----> Database
```

Use:

```text
Server ----> Client
```

through WebSockets.

## System Design at Scale

```text
Users
  |
Load Balancer
  |
Node.js API Servers
  |
---------------------------
|                         |
Redis                 MySQL
                           |
                     Read Replicas
```

## Future Improvements

1. Kafka for event streaming
2. Notification microservice
3. Push notifications
4. Message queues
5. Horizontal scaling

## Conclusion

To scale the notification system:

* Use Redis caching
* Implement pagination
* Use infinite scrolling
* Partition large tables
* Add read replicas
* Use WebSockets for real-time updates

These improvements make the system highly scalable, reliable, and performant.



---

# Stage 5 - Scalable Notification Delivery System

## Problem Statement

The current notification system sends notifications synchronously.

Example:

```text id="z6h3x7"
Create Notification
        |
Save to Database
        |
Send Email
        |
Send Push Notification
        |
Return Response
```

Problems:

* Slow response time
* Failure in one service affects the entire system
* Difficult to scale for thousands of users
* High load during placement drives

---

# Proposed Solution - Event Driven Architecture

Use a Message Queue such as:

* Apache Kafka
* RabbitMQ

Architecture:

```text id="a4e6qt"
Admin / HR Portal
        |
   Notification API
        |
     Message Queue
        |
--------------------------------
|              |              |
DB Worker   Email Worker   Push Worker
```

Benefits:

* Asynchronous processing
* Faster API responses
* Better scalability
* Fault tolerance
* Independent services

---

# Notification Flow

## Step 1

User creates a notification.

```text id="v16n7v"
POST /notifications
```

## Step 2

Notification API validates the request.

## Step 3

API publishes an event.

Example:

```json id="x5o6ur"
{
  "notificationId": "n123",
  "userId": "u456",
  "type": "Placement",
  "message": "Microsoft hiring for SDE roles"
}
```

## Step 4

Workers consume the message.

### Database Worker

* Saves notification to MySQL.

### Email Worker

* Sends email notification.

### Push Worker

* Sends mobile/web push notification.

---

# Pseudocode

## Producer

```javascript id="1rltva"
function createNotification(notification) {
    queue.publish(notification);

    return {
        success: true,
        message: "Notification queued successfully"
    };
}
```

## Consumer

```javascript id="xbh5ov"
function processNotification(notification) {
    saveToDatabase(notification);
    sendEmail(notification);
    sendPushNotification(notification);
}
```

---

# Retry Mechanism

If a worker fails:

```text id="o8f35a"
Attempt 1
Attempt 2
Attempt 3
```

If all retries fail:

```text id="ok0xgm"
Dead Letter Queue (DLQ)
```

Benefits:

* Prevents message loss
* Allows later processing
* Improves reliability

---

# Fault Tolerance

If Email Service fails:

```text id="n6ml8z"
Database Worker     ✓
Push Worker         ✓
Email Worker        ✗
```

Only the email task is retried.

The entire notification system continues to work.

---

# Horizontal Scaling

Multiple workers can run simultaneously.

```text id="pm0ocv"
Queue
  |
--------------------------
|           |            |
Worker 1   Worker 2    Worker 3
```

Benefits:

* High throughput
* Better resource utilization
* Supports millions of notifications.

---

# Rate Limiting

Prevent notification spam.

Example:

```text id="d8t1x4"
Maximum 100 notifications/minute
```

---

# Monitoring

Track:

* Queue size
* Failed jobs
* Processing latency
* Delivery success rate

Tools:

* Prometheus
* Grafana

---

# Final Architecture

```text id="a5y1qj"
Users/Admin
      |
Notification API
      |
   Message Queue
      |
-----------------------------------
|              |                 |
DB Worker   Email Worker   Push Worker
      |
     MySQL
      |
     Redis
```

---

# Conclusion

To support large-scale notification delivery:

1. Use asynchronous queues.
2. Separate workers by responsibility.
3. Add retries and Dead Letter Queues.
4. Scale workers horizontally.
5. Monitor system health.

This architecture is highly scalable, fault tolerant, and suitable for production systems handling millions of notifications.



# Maintaining Top 10 Efficiently

A Min Heap of size 10 can be maintained.

Algorithm:
1. Insert notifications until heap size becomes 10.
2. For every new notification:
   - Calculate priority score.
   - Compare with the minimum element.
   - Replace if the new notification has higher priority.

Time Complexity:
O(log 10) ≈ O(1)

Space Complexity:
O(10)

