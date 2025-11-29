# MindCare Pro - 质量标准与部署规范
## Part 4: 质量门、测试、部署

---

## ✅ 7. 质量标准 (Quality Standards)

### 7.1 代码质量标准

#### 后端 (Python/Django)
```yaml
代码覆盖率: ≥ 85%
复杂度: Cyclomatic Complexity ≤ 10
代码风格: Black + isort + flake8
类型检查: mypy (strict mode)
安全扫描: bandit + safety
```

#### 前端 (React/TypeScript)
```yaml
代码覆盖率: ≥ 80%
类型覆盖: 100% (TypeScript strict mode)
代码风格: ESLint + Prettier
无障碍: axe-core (0 violations)
性能: Lighthouse Score ≥ 90
```

### 7.2 测试策略

#### 单元测试
```python
# 后端示例
class AssessmentServiceTest(TestCase):
    def test_gad7_scoring(self):
        """测试GAD-7评分算法"""
        answers = [3, 3, 3, 2, 2, 2, 1]  # 总分19
        score = calculate_gad7_score(answers)
        self.assertEqual(score, 19)
        self.assertEqual(get_severity(score), 'severe')
    
    def test_suicide_risk_detection(self):
        """测试自杀风险检测"""
        answers = [2, 2, 2, 2, 2, 2, 2, 2, 3]  # PHQ-9第9题=3
        result = submit_phq9(user, answers)
        self.assertTrue(result.suicide_risk)
        self.assertTrue(CrisisEvent.objects.filter(user=user).exists())
```

```typescript
// 前端示例
describe('MoodTracker', () => {
  it('should record mood entry', async () => {
    const { getByRole, getByText } = render(<MoodTracker />);
    
    fireEvent.click(getByRole('button', { name: /anxious/i }));
    fireEvent.change(getByRole('slider'), { target: { value: 7 } });
    fireEvent.click(getByRole('button', { name: /save/i }));
    
    await waitFor(() => {
      expect(getByText(/mood recorded/i)).toBeInTheDocument();
    });
  });
});
```

#### 集成测试
```python
class APIIntegrationTest(APITestCase):
    def test_assessment_workflow(self):
        """测试完整评估流程"""
        # 1. 登录
        response = self.client.post('/auth/login', {
            'username': 'testuser',
            'password': 'testpass'
        })
        token = response.data['token']
        
        # 2. 获取量表
        response = self.client.get(
            '/assessments/gad7',
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(response.status_code, 200)
        
        # 3. 提交答案
        response = self.client.post(
            '/assessments/gad7/submit',
            {'answers': [3, 3, 3, 2, 2, 2, 1]},
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['score'], 19)
```

#### 端到端测试 (E2E)
```typescript
// Playwright示例
test('complete CBT thought record', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');
  
  await page.goto('/interventions/cbt/thought-record');
  await page.fill('[name="situation"]', 'Meeting with boss');
  await page.fill('[name="automatic_thought"]', 'I will fail');
  await page.selectOption('[name="distortion"]', 'catastrophizing');
  await page.fill('[name="evidence_for"]', 'I made a mistake last week');
  await page.fill('[name="evidence_against"]', 'I have succeeded many times');
  await page.fill('[name="alternative_thought"]', 'I can handle this');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('text=Thought record saved')).toBeVisible();
});
```

#### 性能测试
```python
# Locust负载测试
class UserBehavior(TaskSet):
    @task(3)
    def view_dashboard(self):
        self.client.get('/progress/dashboard')
    
    @task(2)
    def record_mood(self):
        self.client.post('/symptoms/mood', {
            'mood_type': 'anxious',
            'intensity': 7,
            'triggers': ['work']
        })
    
    @task(1)
    def submit_assessment(self):
        self.client.post('/assessments/gad7/submit', {
            'answers': [2, 2, 2, 2, 2, 2, 2]
        })

class WebsiteUser(HttpUser):
    tasks = [UserBehavior]
    wait_time = between(1, 5)
```

#### 安全测试
```bash
# OWASP ZAP自动化扫描
zap-cli quick-scan --self-contained \
  --start-options '-config api.disablekey=true' \
  https://staging.mindcare.pro

# SQL注入测试
sqlmap -u "https://api.mindcare.pro/users/me" \
  --cookie="token=..." --level=5 --risk=3

# XSS测试
python xsser.py -u "https://mindcare.pro/journal/new" \
  --cookie="token=..." --auto
```

### 7.3 质量门检查清单

#### 代码提交前（Pre-commit）
- [ ] 代码格式化通过
- [ ] Linter检查通过
- [ ] 类型检查通过
- [ ] 单元测试通过
- [ ] 无安全漏洞

#### Pull Request
- [ ] 代码审查通过（至少2人）
- [ ] 集成测试通过
- [ ] 代码覆盖率达标
- [ ] 文档已更新
- [ ] 变更日志已记录

#### 部署到Staging
- [ ] 所有测试通过
- [ ] E2E测试通过
- [ ] 性能测试通过
- [ ] 安全扫描通过
- [ ] 无障碍测试通过

#### 部署到Production
- [ ] Staging环境验证通过
- [ ] 回滚计划已准备
- [ ] 监控告警已配置
- [ ] 数据库迁移已测试
- [ ] 负载测试通过

---

## 🚀 8. 部署配置

### 8.1 Docker配置

#### Dockerfile (后端)
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    postgresql-client \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# 安装Python依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用代码
COPY . .

# 收集静态文件
RUN python manage.py collectstatic --noinput

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD python manage.py check --deploy || exit 1

EXPOSE 8000

CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "4"]
```

#### Dockerfile (前端)
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### docker-compose.yml
```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: mindcare
      POSTGRES_USER: mindcare
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U mindcare"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    command: gunicorn config.wsgi:application --bind 0.0.0.0:8000
    environment:
      DATABASE_URL: postgresql://mindcare:${DB_PASSWORD}@db:5432/mindcare
      REDIS_URL: redis://redis:6379/0
      SECRET_KEY: ${SECRET_KEY}
      ALLOWED_HOSTS: ${ALLOWED_HOSTS}
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - media_data:/app/media

  celery:
    build: ./backend
    command: celery -A config worker -l info
    environment:
      DATABASE_URL: postgresql://mindcare:${DB_PASSWORD}@db:5432/mindcare
      REDIS_URL: redis://redis:6379/0
    depends_on:
      - db
      - redis

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  media_data:
```

### 8.2 Kubernetes配置

#### deployment.yaml
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mindcare-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: mindcare-backend
  template:
    metadata:
      labels:
        app: mindcare-backend
    spec:
      containers:
      - name: backend
        image: mindcare/backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: mindcare-secrets
              key: database-url
        - name: SECRET_KEY
          valueFrom:
            secretKeyRef:
              name: mindcare-secrets
              key: secret-key
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: mindcare-backend
spec:
  selector:
    app: mindcare-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
  type: LoadBalancer
```

### 8.3 AWS部署配置

#### Terraform配置
```hcl
# VPC
resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support = true
  
  tags = {
    Name = "mindcare-vpc"
  }
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier = "mindcare-db"
  engine = "postgres"
  engine_version = "15.3"
  instance_class = "db.t3.medium"
  allocated_storage = 100
  storage_encrypted = true
  
  db_name = "mindcare"
  username = var.db_username
  password = var.db_password
  
  backup_retention_period = 30
  backup_window = "03:00-04:00"
  maintenance_window = "mon:04:00-mon:05:00"
  
  multi_az = true
  publicly_accessible = false
  
  vpc_security_group_ids = [aws_security_group.db.id]
  db_subnet_group_name = aws_db_subnet_group.main.name
  
  tags = {
    Name = "mindcare-db"
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "mindcare-cluster"
  
  setting {
    name = "containerInsights"
    value = "enabled"
  }
}

# S3 Bucket for media files
resource "aws_s3_bucket" "media" {
  bucket = "mindcare-media-${var.environment}"
  
  tags = {
    Name = "mindcare-media"
  }
}

resource "aws_s3_bucket_encryption_configuration" "media" {
  bucket = aws_s3_bucket.media.id
  
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# CloudFront CDN
resource "aws_cloudfront_distribution" "main" {
  origin {
    domain_name = aws_s3_bucket.media.bucket_regional_domain_name
    origin_id = "S3-mindcare-media"
    
    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.main.cloudfront_access_identity_path
    }
  }
  
  enabled = true
  default_cache_behavior {
    allowed_methods = ["GET", "HEAD"]
    cached_methods = ["GET", "HEAD"]
    target_origin_id = "S3-mindcare-media"
    
    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }
    
    viewer_protocol_policy = "redirect-to-https"
    min_ttl = 0
    default_ttl = 3600
    max_ttl = 86400
  }
  
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
  
  viewer_certificate {
    acm_certificate_arn = var.ssl_certificate_arn
    ssl_support_method = "sni-only"
  }
}
```

### 8.4 监控与告警

#### Prometheus配置
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'mindcare-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'

  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres-exporter:9187']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis-exporter:9121']
```

#### Grafana仪表盘
```json
{
  "dashboard": {
    "title": "MindCare Pro Monitoring",
    "panels": [
      {
        "title": "API Response Time",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
          }
        ]
      },
      {
        "title": "Active Users",
        "targets": [
          {
            "expr": "count(user_sessions_active)"
          }
        ]
      },
      {
        "title": "Crisis Alerts",
        "targets": [
          {
            "expr": "increase(crisis_alerts_total[1h])"
          }
        ]
      }
    ]
  }
}
```

#### 告警规则
```yaml
groups:
  - name: mindcare_alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          
      - alert: DatabaseDown
        expr: up{job="postgres"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Database is down"
          
      - alert: CrisisAlertNotProcessed
        expr: crisis_alert_processing_time_seconds > 30
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Crisis alert not processed within 30 seconds"
```

---

## 📈 9. 性能优化

### 9.1 数据库优化
```sql
-- 索引优化
CREATE INDEX idx_symptom_user_time ON symptom_record(user_id, timestamp DESC);
CREATE INDEX idx_assessment_user_type ON assessment_record(user_id, assessment_type);
CREATE INDEX idx_journal_user_created ON journal_entry(user_id, created_at DESC);

-- 分区表（时序数据）
CREATE TABLE symptom_record_2025 PARTITION OF symptom_record
FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

-- 物化视图（报告生成）
CREATE MATERIALIZED VIEW user_progress_summary AS
SELECT 
  user_id,
  AVG(score) as avg_score,
  COUNT(*) as assessment_count,
  MAX(completed_at) as last_assessment
FROM assessment_record
GROUP BY user_id;

CREATE UNIQUE INDEX ON user_progress_summary(user_id);
```

### 9.2 缓存策略
```python
from django.core.cache import cache

class ProgressService:
    @staticmethod
    def get_dashboard_data(user_id):
        cache_key = f'dashboard:{user_id}'
        data = cache.get(cache_key)
        
        if data is None:
            data = {
                'mood_trends': get_mood_trends(user_id),
                'recent_assessments': get_recent_assessments(user_id),
                'milestones': get_milestones(user_id),
            }
            cache.set(cache_key, data, timeout=300)  # 5分钟
        
        return data
```

### 9.3 CDN配置
```nginx
# Nginx配置
location /static/ {
    alias /app/staticfiles/;
    expires 1y;
    add_header Cache-Control "public, immutable";
}

location /media/ {
    alias /app/media/;
    expires 30d;
    add_header Cache-Control "public";
}

# Gzip压缩
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
gzip_min_length 1000;
```

---

**本规范确保平台达到企业级质量和性能标准**
