#!/usr/bin/env python3
"""
UI/UX Pro Max Skill - AI驱动的设计智能工具

这个工具提供专业的UI/UX设计建议，包括：
- 设计系统生成（颜色、字体、风格）
- 组件设计建议
- 响应式布局方案
- 可访问性检查
"""

import json
import sys
from typing import Dict, List, Optional

class DesignSystem:
    """设计系统生成器"""
    
    # 预定义的设计模式库
    DESIGN_PATTERNS = {
        "saas": {
            "name": "SaaS Dashboard",
            "style": "Professional & Modern",
            "color_scheme": {
                "primary": "#3B82F6",
                "secondary": "#10B981",
                "accent": "#F59E0B",
                "background": "#F8FAFC",
                "surface": "#FFFFFF",
                "text": "#1E293B",
                "text_secondary": "#64748B"
            },
            "typography": {
                "heading": "Inter",
                "body": "Inter",
                "scale": "1.25"
            },
            "layout": ["Sidebar", "Top Nav", "Card Grid"],
            "best_for": ["Dashboards", "Admin Panels", "Analytics"]
        },
        "ecommerce": {
            "name": "E-Commerce",
            "style": "Bold & Engaging",
            "color_scheme": {
                "primary": "#EF4444",
                "secondary": "#10B981",
                "accent": "#F59E0B",
                "background": "#F9FAFB",
                "surface": "#FFFFFF",
                "text": "#111827",
                "text_secondary": "#6B7280"
            },
            "typography": {
                "heading": "Poppins",
                "body": "Inter",
                "scale": "1.333"
            },
            "layout": ["Hero", "Product Grid", "Filters", "Cart"],
            "best_for": ["Online Stores", "Marketplaces", "Product Pages"]
        },
        "portfolio": {
            "name": "Portfolio/Creative",
            "style": "Minimal & Elegant",
            "color_scheme": {
                "primary": "#0F172A",
                "secondary": "#64748B",
                "accent": "#3B82F6",
                "background": "#FFFFFF",
                "surface": "#F8FAFC",
                "text": "#0F172A",
                "text_secondary": "#64748B"
            },
            "typography": {
                "heading": "Playfair Display",
                "body": "Inter",
                "scale": "1.414"
            },
            "layout": ["Full Width", "Grid Masonry", "Case Studies"],
            "best_for": ["Portfolios", "Agencies", "Creative Services"]
        },
        "wellness": {
            "name": "Wellness & Spa",
            "style": "Soft & Calming",
            "color_scheme": {
                "primary": "#E8B4B8",
                "secondary": "#A8D5BA",
                "accent": "#D4AF37",
                "background": "#FFF5F5",
                "surface": "#FFFFFF",
                "text": "#2D3436",
                "text_secondary": "#636E72"
            },
            "typography": {
                "heading": "Cormorant Garamond",
                "body": "Montserrat",
                "scale": "1.2"
            },
            "layout": ["Hero Centered", "Soft Cards", "Testimonials"],
            "best_for": ["Spa", "Wellness", "Beauty", "Lifestyle"]
        },
        "tech_startup": {
            "name": "Tech Startup",
            "style": "Innovative & Trustworthy",
            "color_scheme": {
                "primary": "#2563EB",
                "secondary": "#7C3AED",
                "accent": "#06B6D4",
                "background": "#F8FAFC",
                "surface": "#FFFFFF",
                "text": "#1E293B",
                "text_secondary": "#64748B"
            },
            "typography": {
                "heading": "Inter",
                "body": "Inter",
                "scale": "1.25"
            },
            "layout": ["Feature-focused", "Pricing Tables", "CTA Sections"],
            "best_for": ["SaaS", "Startups", "Tech Products"]
        }
    }

    # 组件库最佳实践
    COMPONENT_GUIDELINES = {
        "buttons": {
            "variants": ["Primary", "Secondary", "Outline", "Ghost", "Danger"],
            "sizes": ["Sm", "Md", "Lg", "Xl"],
            "states": ["Default", "Hover", "Active", "Disabled", "Loading"],
            "accessibility": {
                "min_width": "44px",
                "min_height": "44px",
                "contrast": "4.5:1"
            }
        },
        "cards": {
            "types": ["Elevated", "Outlined", "Filled"],
            "features": ["Hover Effects", "Image Support", "Actions"],
            "spacing": {
                "padding": "16px 24px",
                "border_radius": "12px"
            }
        },
        "forms": {
            "input_types": ["Text", "Email", "Password", "Select", "Textarea"],
            "validation": ["Real-time", "On Submit", "On Blur"],
            "accessibility": {
                "labels": "Always visible",
                "errors": "Associated with fields",
                "focus": "Visible outline"
            }
        },
        "navigation": {
            "types": ["Top Nav", "Sidebar", "Tab Bar", "Breadcrumbs"],
            "mobile": ["Hamburger", "Drawer", "Bottom Nav"],
            "patterns": ["Mega Menu", "Dropdowns", "Search"]
        }
    }

    # 响应式断点
    BREAKPOINTS = {
        "mobile": "375px",
        "tablet": "768px",
        "laptop": "1024px",
        "desktop": "1440px",
        "wide": "1920px"
    }

    # 动画和过渡
    ANIMATIONS = {
        "fast": "150ms",
        "normal": "300ms",
        "slow": "500ms",
        "easing": {
            "standard": "cubic-bezier(0.4, 0, 0.2, 1)",
            "decelerate": "cubic-bezier(0.0, 0, 0.2, 1)",
            "accelerate": "cubic-bezier(0.4, 0, 1, 1)"
        }
    }

    @classmethod
    def analyze_requirements(cls, description: str) -> Dict:
        """分析项目需求并推荐设计方案"""
        
        # 简单的关键词匹配
        keywords = description.lower()
        scores = {}
        
        for pattern_id, pattern in cls.DESIGN_PATTERNS.items():
            score = 0
            pattern_name = pattern["name"].lower()
            
            # 检查名称匹配
            if pattern_id in keywords or pattern_name in keywords:
                score += 10
            
            # 检查最佳匹配场景
            for use_case in pattern["best_for"]:
                if use_case.lower() in keywords:
                    score += 5
            
            # 检查关键词
            keyword_mapping = {
                "dashboard": "saas",
                "admin": "saas",
                "analytics": "saas",
                "shop": "ecommerce",
                "store": "ecommerce",
                "product": "ecommerce",
                "portfolio": "portfolio",
                "creative": "portfolio",
                "agency": "portfolio",
                "spa": "wellness",
                "wellness": "wellness",
                "beauty": "wellness",
                "startup": "tech_startup",
                "saas": "tech_startup",
                "tech": "tech_startup"
            }
            
            for kw, pattern in keyword_mapping.items():
                if kw in keywords and pattern_id == pattern:
                    score += 8
            
            scores[pattern_id] = score
        
        # 找到得分最高的模式
        sorted_patterns = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        best_match = sorted_patterns[0][0] if sorted_patterns else "tech_startup"
        
        return {
            "recommended_pattern": best_match,
            "pattern_details": cls.DESIGN_PATTERNS[best_match],
            "confidence": min(100, scores[best_match] * 10),
            "all_scores": scores
        }

    @classmethod
    def generate_css_variables(cls, pattern_id: str) -> str:
        """生成CSS自定义变量"""
        pattern = cls.DESIGN_PATTERNS.get(pattern_id, cls.DESIGN_PATTERNS["tech_startup"])
        colors = pattern["color_scheme"]
        
        css = ":root {\n"
        css += "  /* Color System */\n"
        for name, value in colors.items():
            css += f"  --color-{name}: {value};\n"
        
        css += "\n  /* Typography */\n"
        typo = pattern["typography"]
        heading_font = typo["heading"]
        body_font = typo["body"]
        type_scale = typo["scale"]
        css += f'  --font-heading: "{heading_font}", system-ui, sans-serif;\n'
        css += f'  --font-body: "{body_font}", system-ui, sans-serif;\n'
        css += f'  --type-scale: {type_scale};\n'
        
        css += "\n  /* Spacing */\n"
        for i in range(1, 13):
            css += f"  --space-{i}: {i * 4}px;\n"
        
        css += "\n  /* Border Radius */\n"
        css += "  --radius-sm: 4px;\n"
        css += "  --radius-md: 8px;\n"
        css += "  --radius-lg: 12px;\n"
        css += "  --radius-xl: 16px;\n"
        css += "  --radius-full: 9999px;\n"
        
        css += "\n  /* Shadows */\n"
        css += "  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);\n"
        css += "  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);\n"
        css += "  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);\n"
        css += "  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);\n"
        
        css += "\n  /* Transitions */\n"
        anim_fast = cls.ANIMATIONS['fast']
        anim_normal = cls.ANIMATIONS['normal']
        anim_slow = cls.ANIMATIONS['slow']
        css += f'  --transition-fast: {anim_fast};\n'
        css += f'  --transition-normal: {anim_normal};\n'
        css += f'  --transition-slow: {anim_slow};\n'
        
        css += "}\n"
        
        return css

    @classmethod
    def generate_tailwind_config(cls, pattern_id: str) -> Dict:
        """生成Tailwind CSS配置"""
        pattern = cls.DESIGN_PATTERNS.get(pattern_id, cls.DESIGN_PATTERNS["tech_startup"])
        colors = pattern["color_scheme"]
        
        typo = pattern["typography"]
        return {
            "theme": {
                "extend": {
                    "colors": {
                        "primary": colors["primary"],
                        "secondary": colors["secondary"],
                        "accent": colors["accent"],
                        "background": colors["background"],
                        "surface": colors["surface"],
                        "text": colors["text"],
                        "text-secondary": colors["text_secondary"]
                    },
                    "fontFamily": {
                        "heading": [typo["heading"], "system-ui", "sans-serif"],
                        "body": [typo["body"], "system-ui", "sans-serif"]
                    },
                    "borderRadius": {
                        "DEFAULT": "8px",
                        "lg": "12px",
                        "xl": "16px"
                    },
                    "boxShadow": {
                        "soft": "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
                    }
                }
            }
        }

    @classmethod
    def get_component_guidelines(cls, component_type: str = None) -> Dict:
        """获取组件设计指南"""
        if component_type:
            return cls.COMPONENT_GUIDELINES.get(component_type, {})
        return cls.COMPONENT_GUIDELINES

    @classmethod
    def get_accessibility_checklist(cls) -> List[str]:
        """获取可访问性检查清单"""
        return [
            "颜色对比度至少4.5:1（普通文本）",
            "颜色对比度至少3:1（大文本）",
            "所有交互元素最小尺寸44x44px",
            "所有图片都有alt属性",
            "表单元素都有关联的label",
            "键盘导航完整支持",
            "焦点状态清晰可见",
            "页面有正确的语义化标题层级",
            "链接文本描述清晰",
            "表单错误信息关联到对应字段",
            "支持 prefers-reduced-motion",
            "语言属性正确设置"
        ]

    @classmethod
    def get_design_checklist(cls) -> List[str]:
        """获取设计检查清单"""
        return [
            "一致的间距系统",
            "统一的颜色调色板",
            "清晰的字体层级",
            "明确的视觉层次",
            "适当的留白",
            "一致的图标风格",
            "清晰的交互反馈",
            "加载状态设计",
            "空状态设计",
            "错误状态设计",
            "悬停状态效果",
            "响应式布局完整"
        ]

def main():
    """CLI入口点"""
    if len(sys.argv) < 2:
        print("""
UI/UX Pro Max Design Intelligence

使用方法:
  python ui_ux_skill.py analyze "项目描述"  - 分析需求并推荐设计方案
  python ui_ux_skill.py css <模式ID>          - 生成CSS变量
  python ui_ux_skill.py tailwind <模式ID>     - 生成Tailwind配置
  python ui_ux_skill.py components [类型]     - 获取组件设计指南
  python ui_ux_skill.py checklist             - 获取设计和可访问性检查清单
  python ui_ux_skill.py patterns             - 列出所有设计模式

可用模式:
  saas, ecommerce, portfolio, wellness, tech_startup
""")
        sys.exit(1)

    command = sys.argv[1]

    if command == "analyze" and len(sys.argv) > 2:
        description = sys.argv[2]
        result = DesignSystem.analyze_requirements(description)
        print(json.dumps(result, indent=2, ensure_ascii=False))

    elif command == "css" and len(sys.argv) > 2:
        pattern_id = sys.argv[2]
        css = DesignSystem.generate_css_variables(pattern_id)
        print(css)

    elif command == "tailwind" and len(sys.argv) > 2:
        pattern_id = sys.argv[2]
        config = DesignSystem.generate_tailwind_config(pattern_id)
        print(json.dumps(config, indent=2))

    elif command == "components":
        comp_type = sys.argv[3] if len(sys.argv) > 3 else None
        guidelines = DesignSystem.get_component_guidelines(comp_type)
        print(json.dumps(guidelines, indent=2, ensure_ascii=False))

    elif command == "checklist":
        design_checklist = DesignSystem.get_design_checklist()
        a11y_checklist = DesignSystem.get_accessibility_checklist()
        print("=== 设计检查清单 ===")
        for item in design_checklist:
            print(f"  - {item}")
        print("\n=== 可访问性检查清单 ===")
        for item in a11y_checklist:
            print(f"  - {item}")

    elif command == "patterns":
        print("=== 可用设计模式 ===")
        for pid, pattern in DesignSystem.DESIGN_PATTERNS.items():
            print(f"\n{pid}: {pattern['name']}")
            print(f"  风格: {pattern['style']}")
            print(f"  适用于: {', '.join(pattern['best_for'])}")

    else:
        print("未知命令或参数缺失")
        sys.exit(1)

if __name__ == "__main__":
    main()