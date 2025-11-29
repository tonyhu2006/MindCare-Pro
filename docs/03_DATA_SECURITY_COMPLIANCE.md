# MindCare Pro - 数据安全与合规规范
## Part 3: 数据模型、安全、合规

---

## 📊 4. 数据模型设计

### 4.1 核心数据模型

```python
# 用户模型
class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    data_sharing_consent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

# 评估记录
class AssessmentRecord(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    assessment_type = models.CharField(max_length=50)
    answers = EncryptedJSONField()  # 加密存储
    score = models.IntegerField()
    severity = models.CharField(max_length=20)
    suicide_risk = models.BooleanField(default=False)
    completed_at = models.DateTimeField(auto_now_add=True)

# 症状记录（时序数据）
class SymptomRecord(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    symptom_type = models.CharField(max_length=50)
    timestamp = models.DateTimeField(auto_now_add=True)
    data = models.JSONField()

# 干预记录
class InterventionRecord(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    intervention_type = models.CharField(max_length=50)
    module = models.CharField(max_length=50)
    started_at = models.DateTimeField()
    completed_at = models.DateTimeField(null=True)
    effectiveness_rating = models.IntegerField(null=True)

# 日记条目（端到端加密）
class JournalEntry(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    content = EncryptedTextField()  # E2E加密
    mood_tags = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

# 协作关系
class CollaborationRelationship(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey(User, related_name='patient_relationships')
    collaborator = models.ForeignKey(User, related_name='collaborator_relationships')
    relationship_type = models.CharField(max_length=20)
    permissions = models.JSONField(default=dict)
    status = models.CharField(max_length=20)
```

---

## 🔒 5. 安全与合规

### 5.1 HIPAA合规（美国医疗隐私法）

#### 技术保障措施
- **访问控制**：基于角色的访问控制(RBAC)
- **审计控制**：完整的审计日志
- **完整性控制**：数据完整性验证
- **传输安全**：TLS 1.3加密
- **加密**：静态数据AES-256加密

#### 管理保障措施
- **风险分析**：定期安全评估
- **员工培训**：HIPAA合规培训
- **应急响应**：数据泄露应急计划
- **业务伙伴协议**：与第三方服务商签署BAA

### 5.2 GDPR合规（欧盟数据保护法规）

#### 用户权利
- **访问权**：用户可导出所有个人数据
- **更正权**：用户可修改个人信息
- **删除权**：用户可请求删除账户（"被遗忘权"）
- **限制处理权**：用户可限制数据使用
- **数据可携带权**：标准格式导出数据
- **反对权**：用户可反对数据处理

#### 技术实现
```python
# 数据导出
class DataExportView(APIView):
    def post(self, request):
        user = request.user
        data = {
            'profile': serialize_user(user),
            'assessments': serialize_assessments(user),
            'symptoms': serialize_symptoms(user),
            'journal': serialize_journal(user),
            # ... 所有个人数据
        }
        return Response(data, format='json')

# 数据删除
class DataDeletionView(APIView):
    def delete(self, request):
        user = request.user
        # 匿名化而非直接删除（保留统计数据）
        anonymize_user_data(user)
        user.is_active = False
        user.save()
        return Response(status=204)
```

### 5.3 数据加密策略

#### 传输加密
- **HTTPS**: TLS 1.3
- **WebSocket**: WSS (TLS)
- **API**: 所有API端点强制HTTPS

#### 静态数据加密
```python
from cryptography.fernet import Fernet
from django.conf import settings

class EncryptedTextField(models.TextField):
    """端到端加密字段"""
    
    def get_prep_value(self, value):
        if value is None:
            return value
        fernet = Fernet(settings.ENCRYPTION_KEY)
        return fernet.encrypt(value.encode()).decode()
    
    def from_db_value(self, value, expression, connection):
        if value is None:
            return value
        fernet = Fernet(settings.ENCRYPTION_KEY)
        return fernet.decrypt(value.encode()).decode()
```

#### 密钥管理
- **生产环境**: AWS KMS / Azure Key Vault
- **开发环境**: 环境变量
- **密钥轮换**: 每90天自动轮换

### 5.4 审计日志

```python
class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=100)
    resource_type = models.CharField(max_length=50)
    resource_id = models.UUIDField()
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    details = models.JSONField(default=dict)
    
    class Meta:
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['action', 'timestamp']),
        ]

# 审计装饰器
def audit_log(action):
    def decorator(func):
        @wraps(func)
        def wrapper(request, *args, **kwargs):
            result = func(request, *args, **kwargs)
            AuditLog.objects.create(
                user=request.user,
                action=action,
                ip_address=get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT'),
                details={'args': args, 'kwargs': kwargs}
            )
            return result
        return wrapper
    return decorator
```

### 5.5 认证与授权

#### 多因素认证(MFA)
```python
from django_otp.plugins.otp_totp.models import TOTPDevice

class MFAView(APIView):
    def post(self, request):
        user = authenticate(
            username=request.data['username'],
            password=request.data['password']
        )
        if user:
            # 检查是否启用MFA
            if user.totpdevice_set.filter(confirmed=True).exists():
                # 需要OTP验证
                return Response({'requires_otp': True})
            else:
                # 直接登录
                return Response({'token': generate_jwt(user)})
```

#### 基于角色的访问控制(RBAC)
```python
PERMISSIONS = {
    'patient': [
        'view_own_data',
        'create_journal',
        'submit_assessment',
    ],
    'family': [
        'view_shared_data',
        'receive_crisis_alerts',
    ],
    'therapist': [
        'view_patient_data',
        'add_notes',
        'create_treatment_plan',
    ],
    'doctor': [
        'view_patient_data',
        'add_diagnosis',
        'prescribe',
    ],
    'admin': [
        'manage_users',
        'manage_content',
        'view_audit_logs',
    ]
}

def has_permission(user, permission):
    return permission in PERMISSIONS.get(user.role, [])
```

### 5.6 危机干预协议

```python
class CrisisProtocol:
    """危机干预自动化流程"""
    
    @staticmethod
    def handle_suicide_risk(assessment_record):
        """处理自杀风险"""
        if assessment_record.suicide_risk:
            # 1. 立即通知紧急联系人
            notify_emergency_contacts(assessment_record.user)
            
            # 2. 显示危机资源
            show_crisis_resources(assessment_record.user)
            
            # 3. 通知分配的咨询师
            notify_therapist(assessment_record.user)
            
            # 4. 记录危机事件
            CrisisEvent.objects.create(
                user=assessment_record.user,
                trigger='phq9_question9',
                severity='high',
                auto_response_sent=True
            )
            
            # 5. 如果用户有治疗师，创建紧急任务
            if assessment_record.user.therapist:
                create_urgent_task(
                    therapist=assessment_record.user.therapist,
                    patient=assessment_record.user,
                    priority='critical'
                )
```

---

## ⚖️ 6. 法律免责声明

### 6.1 平台免责声明模板

```
重要声明：

1. 本平台是心理健康辅助工具，不能替代专业医疗诊断和治疗。

2. 如果您有自杀想法或处于危机状态，请立即：
   - 拨打紧急服务电话（美国：988，中国：12320）
   - 前往最近的急诊室
   - 联系您的心理健康专业人员

3. 本平台提供的内容仅供教育和信息目的，不构成医疗建议。

4. 使用本平台不建立医患关系。

5. 我们采取合理措施保护您的隐私，但无法保证绝对安全。

6. 您对使用本平台的决定承担全部责任。

7. 在适用法律允许的最大范围内，我们不对任何直接、间接、偶然、
   特殊或后果性损害承担责任。

使用本平台即表示您已阅读、理解并同意本免责声明。
```

### 6.2 知情同意书

```python
class InformedConsent(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    consent_type = models.CharField(max_length=50)
    version = models.CharField(max_length=20)
    agreed_at = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField()
    
    # 必须同意的项目
    REQUIRED_CONSENTS = [
        'terms_of_service',
        'privacy_policy',
        'disclaimer',
        'data_usage',
    ]
```

---

**本规范确保平台符合最高级别的安全和合规标准**
