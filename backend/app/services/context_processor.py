from app.models import PageContext


class ContextProcessor:
    """Processes page context into a format suitable for the LLM."""

    @staticmethod
    def format_context(context: PageContext) -> str:
        """Format page context as a string for the LLM prompt."""
        parts = [
            f"## Current Page",
            f"URL: {context.url}",
            f"Title: {context.title}",
            "",
            "## Page Content",
            context.content.text[:5000] if context.content.text else "(No text content)",
        ]

        # Add form information if available
        if context.content.forms:
            parts.append("")
            parts.append("## Forms on Page")
            for i, form in enumerate(context.content.forms[:5], 1):
                form_desc = f"Form {i}"
                if form.name:
                    form_desc += f" (name: {form.name})"
                if form.id:
                    form_desc += f" (id: {form.id})"
                parts.append(form_desc)

                for field in form.fields[:10]:
                    field_desc = f"  - {field.type}"
                    if field.label:
                        field_desc += f": {field.label}"
                    elif field.name:
                        field_desc += f": {field.name}"
                    elif field.placeholder:
                        field_desc += f": {field.placeholder}"
                    if field.id:
                        field_desc += f" (id: {field.id})"
                    parts.append(field_desc)

        # Add button information if available
        if context.content.buttons:
            parts.append("")
            parts.append("## Buttons on Page")
            for button in context.content.buttons[:15]:
                parts.append(f"  - \"{button.text}\" (selector: {button.selector})")

        # Add important links if available
        if context.content.links:
            parts.append("")
            parts.append("## Links on Page (first 10)")
            for link in context.content.links[:10]:
                parts.append(f"  - \"{link.text}\" -> {link.href}")

        return "\n".join(parts)

    @staticmethod
    def get_available_selectors(context: PageContext) -> dict:
        """Extract all available selectors from the context."""
        selectors = {
            "buttons": [],
            "forms": [],
            "links": [],
        }

        if context.content.buttons:
            selectors["buttons"] = [
                {"text": b.text, "selector": b.selector}
                for b in context.content.buttons
            ]

        if context.content.forms:
            for form in context.content.forms:
                for field in form.fields:
                    if field.id:
                        selectors["forms"].append({
                            "label": field.label or field.name or field.placeholder,
                            "selector": f"#{field.id}",
                            "type": field.type,
                        })

        if context.content.links:
            selectors["links"] = [
                {"text": l.text, "href": l.href}
                for l in context.content.links[:20]
            ]

        return selectors
