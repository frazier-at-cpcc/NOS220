#!/bin/bash
# Remove numbered prefixes from section headings
# Transforms "= 1.1. Title" to "= Title"
# Transforms "= 12.3. Title" to "= Title"
# Only modifies the first line if it matches the pattern

count=0

find docs/modules/ROOT/pages -name "section-*.adoc" | while read -r file; do
  if head -1 "$file" | grep -qE '^= [0-9]+\.[0-9]+\. '; then
    sed -i '' '1s/^= [0-9]*\.[0-9]*\. /= /' "$file"
    count=$((count + 1))
    echo "Fixed: $file"
  fi
done

echo "Done. Headings fixed."
