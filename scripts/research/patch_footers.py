# Post-process docx per toc.md: patch footer PAGE instrText with explicit format
# switches (ROMAN for front matter, arabic for body) and strip empty <w:pgNumType/>.
import re
import shutil
import sys
import zipfile

DOCX = "/home/z/my-project/download/Hermes_Ecosystem_Forensic_Analysis_and_Gateway_Plan.docx"
TMP = DOCX + ".tmp"


def main():
    zin = zipfile.ZipFile(DOCX, "r")
    names = zin.namelist()
    files = {n: zin.read(n) for n in names}
    zin.close()

    doc = files["word/document.xml"].decode("utf-8")
    rels = files["word/_rels/document.xml.rels"].decode("utf-8")

    # Map rId -> footer file
    rid_to_target = dict(re.findall(r'<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"', rels))

    # Walk sectPr blocks in order; associate fmt with footerReference ids
    fmt_for_footer = {}
    for sect in re.finditer(r"<w:sectPr[^>]*>.*?</w:sectPr>", doc, re.S):
        block = sect.group(0)
        m = re.search(r'<w:pgNumType[^>]*w:fmt="([^"]+)"', block)
        fmt = m.group(1) if m else None
        for fid in re.findall(r'<w:footerReference[^>]*r:id="([^"]+)"', block):
            target = rid_to_target.get(fid, "")
            fname = "word/" + target.lstrip("/")
            if fmt == "upperRoman":
                fmt_for_footer[fname] = "ROMAN"
            elif fmt == "decimal":
                fmt_for_footer[fname] = "arabic"

    patched = []
    for fname, switch in fmt_for_footer.items():
        if fname not in files:
            continue
        xml = files[fname].decode("utf-8")
        new_xml, n = re.subn(
            r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
            r"\1 PAGE \\* " + switch + r" \\* MERGEFORMAT \2",
            xml)
        if n:
            files[fname] = new_xml.encode("utf-8")
            patched.append((fname, switch, n))

    # Remove empty pgNumType (cover section artifact)
    doc2, removed = re.subn(r"<w:pgNumType/>", "", doc)
    files["word/document.xml"] = doc2.encode("utf-8")

    zout = zipfile.ZipFile(TMP, "w", zipfile.ZIP_DEFLATED)
    for n in names:
        zout.writestr(n, files[n])
    zout.close()
    shutil.move(TMP, DOCX)
    print("Patched footers:", patched, "| empty pgNumType removed:", removed)


if __name__ == "__main__":
    main()
