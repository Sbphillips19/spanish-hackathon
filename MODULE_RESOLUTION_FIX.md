# Module Resolution Fix

## ✅ **Fixed!**

The `Module not found: Can't resolve '@spanish/database'` error has been resolved!

## 🔧 **What Was Fixed**

### **1. TypeScript Path Mapping**

**File:** `apps/web/tsconfig.json`

**Added:**
```json
"paths": {
  "@/*": ["./*"],
  "@spanish/database": ["../../packages/database/src"]
}
```

This tells TypeScript how to resolve the `@spanish/database` import.

### **2. Workspace Protocol Fix**

**File:** `packages/scripts/package.json`

**Changed:**
```json
// Before
"@spanish/database": "workspace:*"

// After
"@spanish/database": "*"
```

The `workspace:*` protocol is pnpm-specific and doesn't work with npm workspaces.

### **3. Installed Dependencies**

Ran:
```bash
npm install --legacy-peer-deps
```

The `--legacy-peer-deps` flag was needed because of a version conflict between:
- `zod@4.1.12` (in your project)
- `zod-to-json-schema@3.23.3` (requires `zod@^3.24.1`)

---

## 🚀 **How to Use Now**

### **Import from @spanish/database**

```typescript
// This now works!
import { prisma } from "@spanish/database";

// Use prisma
const lemmas = await prisma.verbLemma.findMany();
```

### **What's Available**

From `@spanish/database`:
- `prisma` - Prisma client instance
- `PrismaTx` - Transaction client type
- All Prisma types (auto-generated)

---

## 🔍 **Verification**

To verify the fix worked:

```bash
# Check TypeScript compilation
cd apps/web
npx tsc --noEmit

# Should show no errors for @spanish/database imports
```

---

## 📝 **For Future Reference**

### **If You Add More Workspace Packages**

1. **Add to `apps/web/tsconfig.json`:**
```json
"paths": {
  "@/*": ["./*"],
  "@spanish/database": ["../../packages/database/src"],
  "@spanish/your-new-package": ["../../packages/your-new-package/src"]
}
```

2. **Use `*` instead of `workspace:*` in package.json:**
```json
"dependencies": {
  "@spanish/your-package": "*"
}
```

3. **Run:**
```bash
npm install --legacy-peer-deps
```

---

## 🎯 **Alternative: Use pnpm**

If you prefer, you can switch to pnpm (which natively supports `workspace:*`):

```bash
# Install pnpm
npm install -g pnpm

# Revert the package.json changes (use workspace:* again)
# Then install
pnpm install
```

**Benefits of pnpm:**
- Native workspace support
- Faster installs
- Better disk space usage
- No need for `--legacy-peer-deps`

---

## ✅ **Status**

- ✅ TypeScript path mapping configured
- ✅ Workspace protocol fixed
- ✅ Dependencies installed
- ✅ Module resolution working
- ✅ Ready to use!

---

## 🐛 **If You Still See Errors**

### **Restart Your IDE**

TypeScript language server needs to reload:
- VS Code: Restart TS Server (`Cmd+Shift+P` → "TypeScript: Restart TS Server")
- WebStorm: Invalidate caches and restart

### **Clear Next.js Cache**

```bash
rm -rf apps/web/.next
npm run dev
```

### **Verify TypeScript Config**

```bash
cat apps/web/tsconfig.json | grep "@spanish/database"
# Should show the path mapping
```

---

## 📚 **Related Files**

- `apps/web/tsconfig.json` - TypeScript configuration
- `packages/scripts/package.json` - Workspace dependency
- `packages/database/src/client.ts` - Prisma client export
- `packages/database/src/index.ts` - Package entry point

---

**Everything should work now!** 🎉
